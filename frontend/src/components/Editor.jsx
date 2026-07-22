import { motion } from 'motion/react';
import { 
  Plus, 
  Send, 
  ChevronLeft, 
  Eye, 
  Code2, 
  Database, 
  Settings, 
  Share2, 
  Rocket, 
  CheckCircle2, 
  Circle,
  Clock,
  Maximize2,
  Terminal,
  FolderTree,
  File,
  ChevronRight,
  ChevronDown,
  Loader2
} from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import axios from 'axios';
import { useContext } from 'react';

import { ApiContext } from '../context/ApiContext';
import { parseXml, StepType } from '../utils/parseXml';
import { useWebContainer } from '../hooks/useWebContainer';

// ─── File Tree Node ──────────────────────────────────────────────
function FileNode({ item, depth, onFileClick, selectedPath }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleClick = () => {
    if (item.type === 'folder') {
      setIsExpanded(!isExpanded);
    } else {
      onFileClick(item);
    }
  };

  const isSelected = item.type === 'file' && item.path === selectedPath;

  return (
    <div className="select-none">
      <div
        className={`flex items-center gap-2 py-1.5 px-2 rounded-lg cursor-pointer transition-colors ${
          isSelected
            ? 'bg-brand-primary/10 text-brand-primary'
            : 'text-slate-500 hover:bg-white/5 hover:text-slate-300'
        }`}
        style={{ paddingLeft: `${depth * 1}rem` }}
        onClick={handleClick}
      >
        {item.type === 'folder' && (
          <span className="text-slate-600">
            {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </span>
        )}
        {item.type === 'folder' ? (
          <FolderTree className="w-3.5 h-3.5 text-brand-secondary" />
        ) : (
          <Code2 className="w-3.5 h-3.5" />
        )}
        <span className="text-xs font-medium truncate">{item.name}</span>
      </div>
      {item.type === 'folder' && isExpanded && item.children && (
        <div>
          {item.children.map((child, index) => (
            <FileNode
              key={`${child.path}-${index}`}
              item={child}
              depth={depth + 1}
              onFileClick={onFileClick}
              selectedPath={selectedPath}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Preview Frame ───────────────────────────────────────────────
function PreviewFrame({ webContainer, files }) {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState('Booting WebContainer...');

  useEffect(() => {
    if (!webContainer || files.length === 0) return;

    let cancelled = false;

    async function run() {
      try {
        setStatus('Installing dependencies...');
        const installProcess = await webContainer.spawn('npm', ['install']);

        installProcess.output.pipeTo(
          new WritableStream({
            write(data) {
              console.log('[npm install]', data);
            },
          })
        );

        await installProcess.exit;

        if (cancelled) return;

        setStatus('Starting dev server...');
        await webContainer.spawn('npm', ['run', 'dev']);

        webContainer.on('server-ready', (port, serverUrl) => {
          if (!cancelled) {
            console.log(`Server ready at ${serverUrl}:${port}`);
            setUrl(serverUrl);
            setStatus('');
          }
        });
      } catch (err) {
        console.error('WebContainer error:', err);
        if (!cancelled) {
          setStatus(`Error: ${err.message}`);
        }
      }
    }

    run();

    return () => {
      cancelled = true;
    };
  }, [webContainer]);

  if (!url) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12">
        <div className="w-full h-full glass rounded-3xl flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-6">
            <Loader2 className="text-brand-primary animate-spin" size={32} />
          </div>
          <div className="text-lg font-bold text-white/40">{status}</div>
          <div className="mt-4 text-xs font-mono text-white/10 uppercase tracking-[0.3em]">
            WebContainer Runtime
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      <div className="p-2 px-4 flex items-center justify-between text-[10px] font-mono text-slate-600 bg-black/20">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-brand-accent" />
            Live Preview
          </span>
          <div className="h-3 w-px bg-white/5" />
          <span className="opacity-40">{url}</span>
        </div>
      </div>
      <iframe
        src={url}
        className="flex-1 w-full border-0 bg-white rounded-b-lg"
        title="Preview"
      />
    </div>
  );
}

// ─── Main Editor Page ────────────────────────────────────────────
export default function EditorPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { backendUrl } = useContext(ApiContext);
  const webcontainer = useWebContainer();

  // Data from Dashboard navigation
  const {
    prompt = '',
    uiPrompts = [],
    chatResponse = '',
    llmMessages: initialLlmMessages = [],
  } = location.state || {};

  const [steps, setSteps] = useState([]);
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [activeTab, setActiveTab] = useState('preview');
  const [showChat, setShowChat] = useState(true);

  // Follow-up chat state
  const [userPrompt, setUserPrompt] = useState('');
  const [llmMessages, setLlmMessages] = useState(initialLlmMessages);
  const [loading, setLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([
    { role: 'user', content: prompt },
  ]);

  // ── Parse initial steps ──────────────────────────────────────
  useEffect(() => {
    const initialSteps = [];

    // Parse the uiPrompts (base template files)
    if (uiPrompts[0]) {
      const templateSteps = parseXml(uiPrompts[0]);
      initialSteps.push(
        ...templateSteps.map((s) => ({ ...s, status: 'pending' }))
      );
    }

    // Parse the chat response (AI-generated files)
    if (chatResponse) {
      const chatSteps = parseXml(chatResponse);
      // Offset IDs so they don't collide with template steps
      const offset = initialSteps.length;
      initialSteps.push(
        ...chatSteps.map((s) => ({
          ...s,
          id: s.id + offset,
          status: 'pending',
        }))
      );
    }

    setSteps(initialSteps);
  }, []);

  // ── Build file tree from steps ───────────────────────────────
  useEffect(() => {
    let originalFiles = [...files];
    let updateHappened = false;

    steps
      .filter(({ status }) => status === 'pending')
      .forEach((step) => {
        updateHappened = true;

        if (step?.type === StepType.CreateFile) {
          let parsedPath = step.path?.split('/') ?? [];
          let currentFileStructure = [...originalFiles];
          let finalAnswerRef = currentFileStructure;
          let currentFolder = '';

          while (parsedPath.length) {
            currentFolder = `${currentFolder}/${parsedPath[0]}`;
            let currentFolderName = parsedPath[0];
            parsedPath = parsedPath.slice(1);

            if (!parsedPath.length) {
              // Final file
              let file = currentFileStructure.find(
                (x) => x.path === currentFolder
              );
              if (!file) {
                currentFileStructure.push({
                  name: currentFolderName,
                  type: 'file',
                  path: currentFolder,
                  content: step.code,
                });
              } else {
                file.content = step.code;
              }
            } else {
              // In a folder
              let folder = currentFileStructure.find(
                (x) => x.path === currentFolder
              );
              if (!folder) {
                currentFileStructure.push({
                  name: currentFolderName,
                  type: 'folder',
                  path: currentFolder,
                  children: [],
                });
              }
              currentFileStructure = currentFileStructure.find(
                (x) => x.path === currentFolder
              ).children;
            }
          }
          originalFiles = finalAnswerRef;
        }
      });

    if (updateHappened) {
      setFiles(originalFiles);
      setSteps((prev) =>
        prev.map((s) => ({
          ...s,
          status: 'completed',
        }))
      );
    }
  }, [steps]);

  // ── Mount files into WebContainer ────────────────────────────
  useEffect(() => {
    if (!webcontainer || files.length === 0) return;

    const createMountStructure = (fileItems) => {
      const mountStructure = {};

      const processFile = (file, isRootFolder) => {
        if (file.type === 'folder') {
          mountStructure[file.name] = {
            directory: file.children
              ? Object.fromEntries(
                  file.children.map((child) => [
                    child.name,
                    processFile(child, false),
                  ])
                )
              : {},
          };
        } else if (file.type === 'file') {
          if (isRootFolder) {
            mountStructure[file.name] = {
              file: { contents: file.content || '' },
            };
          } else {
            return {
              file: { contents: file.content || '' },
            };
          }
        }
        return mountStructure[file.name];
      };

      fileItems.forEach((file) => processFile(file, true));
      return mountStructure;
    };

    const mountStructure = createMountStructure(files);
    console.log('Mounting files:', mountStructure);
    webcontainer.mount(mountStructure);
  }, [files, webcontainer]);

  // ── Follow-up chat handler ───────────────────────────────────
  const handleFollowUpChat = async () => {
    if (!userPrompt.trim() || loading) return;

    const newMessage = { role: 'user', content: userPrompt };

    setChatHistory((prev) => [...prev, newMessage]);
    setLlmMessages((prev) => [...prev, newMessage]);
    setUserPrompt('');
    setLoading(true);

    try {
      const stepsResponse = await axios.post(`${backendUrl}/chat`, {
        messages: [...llmMessages, newMessage],
      });

      const assistantMessage = {
        role: 'assistant',
        content: stepsResponse.data.response,
      };

      setLlmMessages((prev) => [...prev, assistantMessage]);
      setChatHistory((prev) => [
        ...prev,
        { role: 'assistant', content: 'Changes applied ✓' },
      ]);

      // Parse and add new steps
      const newSteps = parseXml(stepsResponse.data.response);
      const offset = steps.length;
      setSteps((prev) => [
        ...prev,
        ...newSteps.map((s) => ({
          ...s,
          id: s.id + offset,
          status: 'pending',
        })),
      ]);
    } catch (err) {
      console.error('Chat error:', err);
      setChatHistory((prev) => [
        ...prev,
        { role: 'assistant', content: '❌ Error generating response. Try again.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // ── Detect language from file extension ──────────────────────
  const getLanguage = (filename) => {
    if (!filename) return 'plaintext';
    const ext = filename.split('.').pop().toLowerCase();
    const map = {
      js: 'javascript',
      jsx: 'javascript',
      ts: 'typescript',
      tsx: 'typescript',
      css: 'css',
      html: 'html',
      json: 'json',
      md: 'markdown',
      py: 'python',
    };
    return map[ext] || 'plaintext';
  };

  // Count completed/total steps
  const completedSteps = steps.filter((s) => s.status === 'completed').length;
  const totalSteps = steps.length;

  return (
    <div className="flex flex-col h-screen bg-[#070707] text-slate-400 overflow-hidden font-sans">
      {/* Header */}
      <header className="h-14 border-b border-white/5 flex items-center justify-between px-2 md:px-4 bg-[#0a0a0a] z-20">
        <div className="flex items-center gap-4 lg:gap-12">
          <div className="flex items-center gap-2 md:gap-4">
            <button 
              onClick={() => navigate('/dashboard')}
              className="p-1.5 hover:bg-white/5 rounded-lg text-slate-500 hover:text-white transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 md:w-8 md:h-8 rounded-lg bg-brand-primary/10 flex items-center justify-center">
                <span className="text-brand-primary text-[10px] font-black italic">DP</span>
              </div>
              <div className="hidden sm:flex items-center gap-2">
                 <span className="text-white font-bold text-sm truncate max-w-[200px] md:max-w-none">{prompt.slice(0, 40)}{prompt.length > 40 ? '...' : ''}</span>
                 <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-brand-primary/10 text-brand-primary text-[10px] font-bold border border-brand-primary/20">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse" />
                    Live
                 </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 md:gap-3">
          <button 
             onClick={() => setShowChat(!showChat)}
             className={`lg:hidden p-2 rounded-lg transition-all ${showChat ? 'bg-brand-primary/10 text-brand-primary' : 'text-slate-500 hover:text-white'}`}
          >
            <Terminal className="w-4 h-4" />
          </button>
          <button className="hidden md:block p-2 hover:bg-white/5 rounded-lg text-slate-500 hover:text-white transition-all">
            <Settings className="w-4 h-4" />
          </button>
          <div className="hidden md:block h-4 w-px bg-white/5 mx-1" />
          <button className="hidden sm:flex items-center gap-2 px-3 py-1.5 h-9 bg-white/5 hover:bg-white/10 text-xs font-bold text-white rounded-lg transition-all border border-white/5">
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Share</span>
          </button>
          <button className="flex items-center gap-2 px-3 md:px-4 py-1.5 h-9 bg-brand-primary text-black font-bold text-xs rounded-lg hover:bg-opacity-90 transition-all glow">
            <Rocket className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Publish</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden relative">
        {/* Chat Panel */}
        <div className={`fixed inset-y-0 left-0 z-30 w-full lg:w-[450px] lg:relative lg:translate-x-0 border-r border-white/5 flex flex-col bg-[#070707] transition-transform duration-300 ${showChat ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="lg:hidden p-4 border-b border-white/5 flex items-center justify-between">
             <span className="text-xs font-bold text-white uppercase tracking-widest">DevPilot Chat</span>
             <button onClick={() => setShowChat(false)} className="p-1 hover:bg-white/5 rounded-lg"><ChevronLeft size={16} /></button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
            {/* Steps Summary */}
            {steps.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 text-white font-black text-xs italic opacity-50">
                  DEVPILOT
                </div>

                {/* Progress bar */}
                {totalSteps > 0 && (
                  <div className="flex items-center gap-4 p-4 bg-brand-primary/5 border border-brand-primary/10 rounded-2xl">
                    <Rocket className="w-5 h-5 text-brand-primary flex-shrink-0" />
                    <div className="flex-1">
                      <div className="text-xs font-bold text-brand-primary mb-1">
                        {completedSteps === totalSteps ? 'Build complete!' : `Building... ${completedSteps}/${totalSteps} steps`}
                      </div>
                      <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0}%` }}
                          transition={{ duration: 0.5 }}
                          className="h-full bg-brand-primary shadow-[0_0_10px_rgba(56,189,248,0.5)]"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Steps list */}
                <div className="space-y-2 pl-2">
                  <h4 className="text-[10px] font-mono font-bold text-slate-600 uppercase tracking-[0.2em] mb-3">
                    Build Steps ({completedSteps}/{totalSteps})
                  </h4>
                  <div className="max-h-[40vh] overflow-y-auto space-y-2 scrollbar-hide">
                    {steps.map((step, idx) => (
                      <div key={idx} className="flex items-start gap-3 group">
                        {step.status === 'completed' ? (
                          <CheckCircle2 size={14} className="text-brand-accent mt-0.5 flex-shrink-0" />
                        ) : step.status === 'in-progress' ? (
                          <div className="w-3.5 h-3.5 rounded-full border-2 border-brand-primary border-t-transparent animate-spin mt-0.5 flex-shrink-0" />
                        ) : (
                          <Circle size={14} className="text-slate-700 mt-0.5 flex-shrink-0" />
                        )}
                        <span
                          className={`text-xs font-medium transition-colors leading-relaxed ${
                            step.status === 'completed'
                              ? 'text-slate-400'
                              : step.status === 'in-progress'
                              ? 'text-brand-primary'
                              : 'text-slate-600'
                          }`}
                        >
                          {step.title}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Chat history (follow-up messages) */}
            {chatHistory.length > 1 && (
              <div className="space-y-4 border-t border-white/5 pt-6">
                {chatHistory.slice(1).map((msg, i) => (
                  <div
                    key={i}
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    {msg.role === 'user' ? (
                      <div className="bg-white/5 border border-white/10 rounded-2xl rounded-tr-sm p-3 max-w-[90%] text-white text-sm font-medium">
                        {msg.content}
                      </div>
                    ) : (
                      <div className="bg-brand-primary/5 border border-brand-primary/10 rounded-2xl rounded-tl-sm p-3 max-w-[90%] text-slate-300 text-sm">
                        {msg.content}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Follow-up prompt input */}
          <div className="p-4 border-t border-white/5 bg-[#0a0a0a]">
            <div className="relative group">
               <div className="absolute -inset-0.5 bg-linear-to-r from-brand-primary/20 to-brand-secondary/20 rounded-2xl blur opacity-0 group-focus-within:opacity-100 transition-opacity" />
               <div className="relative bg-[#0d0d0d] border border-white/10 rounded-xl p-3 flex flex-col gap-3">
                  <textarea 
                    value={userPrompt}
                    onChange={(e) => setUserPrompt(e.target.value)}
                    placeholder="Ask DevPilot to modify the code..."
                    className="w-full h-20 bg-transparent text-slate-200 placeholder:text-slate-600 resize-none px-2 py-1 focus:outline-none text-sm font-medium"
                    disabled={loading}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                        handleFollowUpChat();
                      }
                    }}
                  />
                  <div className="flex items-center justify-between">
                     <div className="flex items-center gap-1.5">
                        <button className="p-1.5 hover:bg-white/5 rounded-lg text-slate-600 transition-colors">
                           <Plus size={16} />
                        </button>
                        <button className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-white/5 text-[10px] font-mono text-slate-600">
                           Standard <ChevronLeft size={10} className="-rotate-90" />
                        </button>
                     </div>
                     <div className="flex items-center gap-3">
                        <button className="flex items-center gap-1.5 text-[10px] font-mono text-slate-700">
                           <Clock size={12} /> Plan
                        </button>
                        <button 
                          onClick={handleFollowUpChat}
                          disabled={!userPrompt.trim() || loading}
                          className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-600 hover:bg-brand-primary hover:text-black transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                           {loading ? (
                             <Loader2 size={14} className="animate-spin" />
                           ) : (
                             <Send size={14} />
                           )}
                        </button>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>

        {/* Preview Panel */}
        <div className="flex-1 bg-[#121212] relative overflow-hidden flex flex-col">
          <div className="p-2 border-b border-white/5 flex items-center justify-between bg-[#0a0a0a]">
            <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl">
               <button 
                 onClick={() => setActiveTab('preview')}
                 className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] md:text-xs font-bold transition-all ${
                   activeTab === 'preview' ? 'bg-white/10 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'
                 }`}
               >
                 <Eye className="w-3 md:w-3.5 h-3 md:h-3.5" />
                 Preview
               </button>
               <button 
                 onClick={() => setActiveTab('code')}
                 className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] md:text-xs font-bold transition-all ${
                   activeTab === 'code' ? 'bg-white/10 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'
                 }`}
               >
                 <Code2 className="w-3 md:w-3.5 h-3 md:h-3.5" />
                 Code
               </button>
               <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] md:text-xs font-bold text-slate-500 hover:text-slate-300 transition-all">
                 <Database className="w-3 md:w-3.5 h-3 md:h-3.5" />
                 Console
               </button>
            </div>
            <div className="flex items-center gap-3 px-4">
               <button className="hover:text-white transition-colors text-slate-600"><Maximize2 size={14} /></button>
               <button className="hover:text-white transition-colors text-slate-600"><Rocket size={14} /></button>
            </div>
          </div>

          {activeTab === 'preview' ? (
            <PreviewFrame webContainer={webcontainer} files={files} />
          ) : (
            <div className="flex-1 flex overflow-hidden">
               {/* File Explorer sidebar */}
               <div className="w-56 lg:w-64 border-r border-white/5 bg-[#0a0a0a] flex flex-col flex-shrink-0">
                  <div className="p-3 flex items-center justify-between border-b border-white/5">
                     <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold">Explorer</span>
                     <span className="text-[10px] font-mono text-slate-700">{files.length} items</span>
                  </div>
                  <div className="flex-1 overflow-y-auto p-2 py-3 space-y-0.5 scrollbar-hide">
                    {files.length === 0 ? (
                      <div className="text-xs text-slate-700 text-center py-8">No files generated yet</div>
                    ) : (
                      files.map((file, index) => (
                        <FileNode
                          key={`${file.path}-${index}`}
                          item={file}
                          depth={0}
                          onFileClick={setSelectedFile}
                          selectedPath={selectedFile?.path}
                        />
                      ))
                    )}
                  </div>
               </div>

               {/* Monaco Editor area */}
               <div className="flex-1 flex flex-col bg-[#070707]">
                  {selectedFile ? (
                    <>
                      <div className="px-4 py-2 border-b border-white/5 flex items-center gap-2">
                        <Code2 size={14} className="text-brand-primary" />
                        <span className="text-xs font-bold text-white">{selectedFile.name}</span>
                        <span className="text-[10px] text-slate-700 font-mono">{selectedFile.path}</span>
                      </div>
                      <div className="flex-1">
                        <Editor
                          height="100%"
                          language={getLanguage(selectedFile.name)}
                          theme="vs-dark"
                          value={selectedFile.content || ''}
                          options={{
                            readOnly: true,
                            minimap: { enabled: false },
                            fontSize: 13,
                            fontFamily: '"JetBrains Mono", monospace',
                            wordWrap: 'on',
                            scrollBeyondLastLine: false,
                            padding: { top: 16, bottom: 16 },
                            lineNumbers: 'on',
                            renderWhitespace: 'none',
                            bracketPairColorization: { enabled: true },
                          }}
                        />
                      </div>
                    </>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                      <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                        <File className="text-slate-700" size={28} />
                      </div>
                      <div className="text-sm font-bold text-slate-600 mb-1">Select a file to view</div>
                      <div className="text-xs text-slate-700">Choose a file from the explorer panel</div>
                    </div>
                  )}
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
