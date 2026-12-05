import { motion } from 'motion/react';
import {
  Plus,
  Send,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Settings,
  Share2,
  Rocket,
  CheckCircle2,
  Circle,
  Clock,
  Terminal,
  Loader2,
  Zap,
  FileEdit,
  Eye,
  MessageCircle,
} from 'lucide-react';
import { useState, useEffect, useContext, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';

import { ApiContext } from '../context/ApiContext';
import { parseXml, StepType } from '../utils/parseXml';
import { useWebContainer } from '../hooks/useWebContainer';

import TabView from '../components/builder/TabView';

// ─── Main Builder Page ─────────────────────────────────────────
export default function Builder() {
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
  const [activeTab, setActiveTab] = useState('code');
  const [showChat, setShowChat] = useState(true);
  const [stepsExpanded, setStepsExpanded] = useState(false);

  // Follow-up chat state
  const [userPrompt, setUserPrompt] = useState('');
  const [llmMessages, setLlmMessages] = useState(initialLlmMessages);
  const [loading, setLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([
    { role: 'user', content: prompt },
  ]);
  const pendingScriptsRef = useRef([]);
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
        } else if (step?.type === StepType.RunScript && step.code?.trim()) {
          pendingScriptsRef.current.push(step.code.trim());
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

  async function syncAndRunScripts() {
    const mountStructure = createMountStructure(files);
    console.log('Mounting files:', mountStructure);
    await webcontainer.mount(mountStructure);

    const scripts = pendingScriptsRef.current.splice(0);
    for (const rawCommand of scripts) {
      const parts = rawCommand.split('&&').map((s) => s.trim()).filter(Boolean);
      for (const cmd of parts) {
        // PreviewFrame already starts the dev server
        if (/^(npm\s+run\s+dev|npm\s+start|vite)\b/.test(cmd)) continue;

        const [bin, ...args] = cmd.split(/\s+/);
        if (!bin) continue;

        console.log('[WebContainer shell]', cmd);
        const proc = await webcontainer.spawn(bin, args);
        proc.output.pipeTo(
          new WritableStream({
            write(data) {
              console.log(`[${cmd}]`, data);
            },
          })
        );
        await proc.exit;
      }
    }
  }

  syncAndRunScripts();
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

  const updateFileTree = (items, targetPath, newContent) =>
    items.map((item) => {
      if (item.type === 'file' && item.path === targetPath) {
        return { ...item, content: newContent };
      }
      if (item.type === 'folder' && item.children) {
        return { ...item, children: updateFileTree(item.children, targetPath, newContent) };
      }
      return item;
    });

  const handleCodeChange = (filePath, newContent) => {
    setFiles((prev) => updateFileTree(prev, filePath, newContent));
    setSelectedFile((prev) =>
      prev && prev.path === filePath ? { ...prev, content: newContent } : prev
    );
    if (webcontainer) {
      webcontainer.fs.writeFile(filePath.replace(/^\//, ''), newContent);
    }
  };

  // Count completed/total steps
  const completedSteps = steps.filter((s) => s.status === 'completed').length;
  const totalSteps = steps.length;

  return (
    <div className="flex flex-col h-screen bg-[#070707] text-slate-400 overflow-hidden font-sans">
      {/* ═══ Header ═══════════════════════════════════════════════ */}
      <header className="h-12 border-b border-white/5 flex items-center justify-between px-3 bg-[#0a0a0a] z-20 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-1.5 hover:bg-white/5 rounded-lg text-slate-500 hover:text-white transition-colors"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-primary/10 flex items-center justify-center">
              <Zap size={14} className="text-brand-primary" />
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-white font-semibold text-sm truncate max-w-[250px]">
                {prompt.slice(0, 50)}{prompt.length > 50 ? '...' : ''}
              </span>
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-brand-primary/10 text-brand-primary text-[10px] font-bold border border-brand-primary/20">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse" />
                Live
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowChat(!showChat)}
            className={`lg:hidden p-2 rounded-lg transition-all ${showChat
                ? 'bg-brand-primary/10 text-brand-primary'
                : 'text-slate-500 hover:text-white'
              }`}
          >
            <Terminal size={16} />
          </button>
          <button className="hidden md:block p-2 hover:bg-white/5 rounded-lg text-slate-500 hover:text-white transition-all">
            <Settings size={16} />
          </button>
          <div className="hidden md:block h-4 w-px bg-white/5" />
          <button className="hidden sm:flex items-center gap-2 px-3 py-1.5 h-8 bg-white/5 hover:bg-white/10 text-xs font-semibold text-white rounded-lg transition-all border border-white/5">
            <Share2 size={14} />
            <span className="hidden md:inline">Share</span>
          </button>
          <button className="flex items-center gap-2 px-3 py-1.5 h-8 bg-brand-primary text-black font-bold text-xs rounded-lg hover:bg-opacity-90 transition-all glow">
            <Rocket size={14} />
            <span className="hidden xs:inline">Publish</span>
          </button>
        </div>
      </header>

      {/* ═══ Main Layout ══════════════════════════════════════════ */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* ── Chat Panel (Left) ─────────────────────────────────── */}
        <div
          className={`fixed inset-y-0 left-0 z-30 w-full lg:w-[380px] lg:relative lg:translate-x-0 border-r border-white/5 flex flex-col bg-[#070707] transition-transform duration-300 flex-shrink-0 ${showChat ? 'translate-x-0' : '-translate-x-full'
            }`}
        >
          {/* Mobile header */}
          <div className="lg:hidden p-3 border-b border-white/5 flex items-center justify-between">
            <span className="text-xs font-bold text-white uppercase tracking-widest">
              DevPilot Chat
            </span>
            <button
              onClick={() => setShowChat(false)}
              className="p-1 hover:bg-white/5 rounded-lg"
            >
              <ChevronLeft size={16} />
            </button>
          </div>

          {/* Chat content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5 scrollbar-hide">
            {/* Steps Summary */}
            {/* User's prompt bubble */}
            {prompt && (
              <div className="flex justify-end">
                <div className="bg-white/5 border border-white/10 rounded-2xl rounded-tr-sm px-4 py-2.5 max-w-[85%] text-white text-sm font-medium">
                  {prompt}
                </div>
              </div>
            )}

            {/* DevPilot response with steps */}
            {steps.length > 0 && (
              <div className="space-y-4">
                {/* Brand label */}
                <div className="text-white font-black text-sm italic">
                  DevPilot
                </div>

                {/* ── Collapsible Actions Card ─────────────── */}
                <button
                  onClick={() => setStepsExpanded(!stepsExpanded)}
                  className="w-full flex items-center justify-between px-4 py-3 border border-white/10 rounded-xl hover:border-white/20 transition-colors group"
                >
                  <div className="flex items-center gap-2.5">
                    <MessageCircle size={16} className="text-slate-500" />
                    <span className="text-sm text-slate-300 font-medium">
                      <span className="text-white font-semibold">{totalSteps}</span>{' '}
                      {completedSteps === totalSteps ? 'actions taken' : 'actions in progress...'}
                    </span>
                    {completedSteps < totalSteps && (
                      <div className="w-3 h-3 rounded-full border-2 border-brand-primary border-t-transparent animate-spin" />
                    )}
                  </div>
                  {stepsExpanded ? (
                    <ChevronUp size={16} className="text-slate-500 group-hover:text-white transition-colors" />
                  ) : (
                    <ChevronDown size={16} className="text-slate-500 group-hover:text-white transition-colors" />
                  )}
                </button>

                {/* ── Expanded Steps List ──────────────────── */}
                {stepsExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="border border-white/10 rounded-xl overflow-hidden"
                  >
                    <div className="max-h-[40vh] overflow-y-auto scrollbar-hide divide-y divide-white/5">
                      {steps.map((step, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/[0.02] transition-colors"
                        >
                          {/* Step icon */}
                          {step.status === 'completed' ? (
                            step.title?.startsWith('Create') ? (
                              <FileEdit size={14} className="text-slate-500 flex-shrink-0" />
                            ) : (
                              <CheckCircle2 size={14} className="text-slate-500 flex-shrink-0" />
                            )
                          ) : step.status === 'in-progress' ? (
                            <div className="w-3.5 h-3.5 rounded-full border-2 border-brand-primary border-t-transparent animate-spin flex-shrink-0" />
                          ) : (
                            <Circle size={14} className="text-slate-700 flex-shrink-0" />
                          )}

                          {/* Action label */}
                          <span className="text-[13px] text-slate-400 font-medium flex-shrink-0">
                            {step.title?.startsWith('Create') ? 'Wrote' : step.title?.split(' ')[0] || 'Action'}
                          </span>

                          {/* File path as code tag */}
                          {step.path && (
                            <code className="text-[12px] bg-white/5 text-slate-300 px-1.5 py-0.5 rounded font-mono truncate">
                              {step.path}
                            </code>
                          )}
                          {!step.path && step.title && (
                            <span className="text-[12px] text-slate-500 truncate">
                              {step.title}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* ── Build Status Text ───────────────────── */}
                {completedSteps === totalSteps && totalSteps > 0 && (
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Build succeeds. The dev server is already running — open the preview to use it.
                  </p>
                )}
              </div>
            )}

            {/* Chat history (follow-up messages) */}
            {chatHistory.length > 1 && (
              <div className="space-y-3 border-t border-white/5 pt-5">
                {chatHistory.slice(1).map((msg, i) => (
                  <div
                    key={i}
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'
                      }`}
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
          <div className="p-3 border-t border-white/5 bg-[#0a0a0a]">
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-linear-to-r from-brand-primary/20 to-brand-secondary/20 rounded-xl blur opacity-0 group-focus-within:opacity-100 transition-opacity" />
              <div className="relative bg-[#0d0d0d] border border-white/10 rounded-xl p-3 flex flex-col gap-2">
                <textarea
                  value={userPrompt}
                  onChange={(e) => setUserPrompt(e.target.value)}
                  placeholder="Ask DevPilot to modify the code..."
                  className="w-full h-16 bg-transparent text-slate-200 placeholder:text-slate-600 resize-none px-1 py-1 focus:outline-none text-sm font-medium"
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
                      <Plus size={14} />
                    </button>
                    <button className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-white/5 text-[10px] font-mono text-slate-600">
                      Standard{' '}
                      <ChevronLeft size={10} className="-rotate-90" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="flex items-center gap-1.5 text-[10px] font-mono text-slate-700">
                      <Clock size={11} /> Plan
                    </button>
                    <button
                      onClick={handleFollowUpChat}
                      disabled={!userPrompt.trim() || loading}
                      className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-slate-600 hover:bg-brand-primary hover:text-black transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <Send size={13} />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Right Panel (TabView) ─────────────────────────────── */}
        <TabView
          activeTab={activeTab}
          onTabChange={setActiveTab}
          files={files}
          selectedFile={selectedFile}
          onFileClick={setSelectedFile}
          webContainer={webcontainer}
          onCodeChange={handleCodeChange}
        />
      </div>
    </div>
  );
}
