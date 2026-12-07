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
  Loader2,
  FileEdit,
  FolderTree,
  Code2,
  MessageCircle,
} from 'lucide-react';
import { useState, useEffect, useContext, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';

import { ApiContext } from '../context/ApiContext';
import { parseXml, StepType } from '../utils/parseXml';
import { useWebContainer } from '../hooks/useWebContainer';

import FileExplorer from '../components/builder/FileExplorer';
import TabView from '../components/builder/TabView';
import DevPilotLogo from '../components/DevPilotLogo';

function findFileByPath(items, targetPath) {
  const normalized = targetPath?.startsWith('/') ? targetPath : `/${targetPath}`;
  for (const item of items) {
    if (item.type === 'file' && item.path === normalized) {
      return item;
    }
    if (item.type === 'folder' && item.children) {
      const found = findFileByPath(item.children, normalized);
      if (found) return found;
    }
  }
  return null;
}

function findDefaultFile(items) {
  const preferred = ['/src/App.tsx', '/src/App.jsx', '/src/index.css', '/package.json'];
  for (const p of preferred) {
    const match = findFileByPath(items, p);
    if (match) return match;
  }
  for (const item of items) {
    if (item.type === 'file') return item;
    if (item.type === 'folder' && item.children) {
      const nested = findDefaultFile(item.children);
      if (nested) return nested;
    }
  }
  return null;
}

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
  const [showFileExplorer, setShowFileExplorer] = useState(true);
  const [mobilePanel, setMobilePanel] = useState('chat'); // 'chat' | 'files' | 'workspace'
  const [stepsExpanded, setStepsExpanded] = useState(true);

  // Follow-up chat state
  const [userPrompt, setUserPrompt] = useState('');
  const [llmMessages, setLlmMessages] = useState(initialLlmMessages);
  const [loading, setLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([
    { role: 'user', content: prompt },
  ]);
  const pendingScriptsRef = useRef([]);
  const needsMountRef = useRef(false);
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
      needsMountRef.current = true;
      setFiles(originalFiles);
      setSelectedFile((prev) => prev || findDefaultFile(originalFiles));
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
  if (!webcontainer || files.length === 0 || !needsMountRef.current) return;
  needsMountRef.current = false;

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

  // Count completed/total steps & build status
  const completedSteps = steps.filter((s) => s.status === 'completed').length;
  const totalSteps = steps.length;
  const progressPercent = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
  const isGenerating = loading || (totalSteps > 0 && completedSteps < totalSteps);

  const handleSelectFile = (file) => {
    setSelectedFile(file);
    setActiveTab('code');
    setMobilePanel('workspace');
  };

  const handleOpenStepFile = (stepPath) => {
    const matched = findFileByPath(files, stepPath);
    if (matched) {
      handleSelectFile(matched);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#F8FAFC] text-[#0F172A] overflow-hidden font-sans">
      {/* ═══ Header ═══════════════════════════════════════════════ */}
      <header className="h-12 border-b border-[#E2E8F0] flex items-center justify-between px-4 bg-[#FFFFFF] z-20 flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            aria-label="Back to dashboard"
            className="p-1.5 hover:bg-[#F8FAFC] rounded-lg text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            <DevPilotLogo className="w-7 h-7 flex-shrink-0" />
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[#0F172A] font-semibold text-sm truncate max-w-[160px] sm:max-w-[280px]">
                {prompt ? `${prompt.slice(0, 50)}${prompt.length > 50 ? '...' : ''}` : 'DevPilot Workspace'}
              </span>
              <span
                className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border border-[#E2E8F0] ${
                  isGenerating
                    ? 'bg-[#E0F2FE] text-[#1E40AF]'
                    : 'bg-[#FFFFFF] text-[#16A34A]'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isGenerating ? 'bg-[#4F46E5]' : 'bg-[#16A34A]'
                  }`}
                />
                {isGenerating ? 'Generating...' : 'Ready'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Workspace settings"
            className="hidden md:block p-2 hover:bg-[#F8FAFC] rounded-lg text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <Settings size={16} />
          </button>
          <div className="hidden md:block h-4 w-px bg-[#E2E8F0]" />
          <button
            type="button"
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 h-8 bg-[#FFFFFF] hover:bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] rounded-lg transition-colors border border-[#E2E8F0] cursor-pointer"
          >
            <Share2 size={14} />
            <span className="hidden md:inline">Share</span>
          </button>
          <button
            type="button"
            className="flex items-center gap-2 px-3.5 py-1.5 h-8 bg-[#4F46E5] hover:bg-[#4338CA] text-white font-semibold text-xs rounded-lg transition-colors shadow-sm cursor-pointer"
          >
            <Rocket size={14} />
            <span>Publish</span>
          </button>
        </div>
      </header>

      {/* ═══ Mobile / Tablet 3-Panel Switcher ═════════════════════ */}
      <div className="lg:hidden px-3 py-2 bg-[#FFFFFF] border-b border-[#E2E8F0] grid grid-cols-3 gap-1.5 flex-shrink-0">
        {[
          { id: 'chat', label: 'AI & Steps', icon: MessageCircle },
          { id: 'files', label: 'Files', icon: FolderTree },
          { id: 'workspace', label: 'Workspace', icon: Code2 },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = mobilePanel === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setMobilePanel(item.id)}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#4F46E5] text-white shadow-xs'
                  : 'bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0] hover:text-[#0F172A]'
              }`}
            >
              <Icon size={13} />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* ═══ Three-Panel Workspace ════════════════════════════════ */}
      <div className="flex-1 flex overflow-hidden lg:p-3 lg:gap-3 bg-[#F8FAFC]">
        {/* ── Panel 1 (Left): AI Steps, Progress & Chat Input ──── */}
        <section
          aria-label="AI assistant and generation steps"
          className={`${
            mobilePanel === 'chat' ? 'flex' : 'hidden'
          } lg:flex w-full lg:w-[330px] xl:w-[360px] flex-shrink-0 bg-[#FFFFFF] lg:rounded-2xl lg:border lg:border-[#E2E8F0] lg:shadow-sm flex-col overflow-hidden`}
        >
          {/* Progress & Status Header */}
          <div className="p-3.5 border-b border-[#E2E8F0] bg-[#FFFFFF]">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isGenerating ? 'bg-[#4F46E5]' : 'bg-[#16A34A]'
                  }`}
                />
                <span className="text-xs font-bold text-[#0F172A]">
                  {isGenerating
                    ? 'Generating Workspace...'
                    : totalSteps > 0
                    ? 'Build Ready'
                    : 'AI Assistant'}
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#E0F2FE] text-[#1E40AF] text-xs font-semibold">
                {completedSteps}/{totalSteps} steps ({progressPercent}%)
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="w-full h-1.5 rounded-full bg-[#E0F2FE] overflow-hidden"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  progressPercent === 100 && !loading ? 'bg-[#16A34A]' : 'bg-[#4F46E5]'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Scrollable Steps & Chat History */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
            {prompt && (
              <div className="flex justify-end">
                <div className="bg-[#E0F2FE] border border-[#E2E8F0] rounded-2xl rounded-tr-sm px-3.5 py-2.5 max-w-[90%] text-[#0F172A] text-sm font-medium">
                  {prompt}
                </div>
              </div>
            )}

            {steps.length > 0 && (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setStepsExpanded(!stepsExpanded)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl hover:border-[#818CF8] transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <MessageCircle size={15} className="text-[#4F46E5]" />
                    <span className="text-xs text-[#64748B] font-medium">
                      <span className="text-[#0F172A] font-semibold">{totalSteps}</span>{' '}
                      {completedSteps === totalSteps ? 'AI steps completed' : 'AI steps running...'}
                    </span>
                    {completedSteps < totalSteps && (
                      <div className="w-3 h-3 rounded-full border-2 border-[#4F46E5] border-t-transparent animate-spin" />
                    )}
                  </div>
                  {stepsExpanded ? (
                    <ChevronUp size={15} className="text-[#64748B] group-hover:text-[#0F172A]" />
                  ) : (
                    <ChevronDown size={15} className="text-[#64748B] group-hover:text-[#0F172A]" />
                  )}
                </button>

                {stepsExpanded && (
                  <div className="border border-[#E2E8F0] bg-[#FFFFFF] rounded-xl overflow-hidden shadow-xs">
                    <div className="max-h-64 overflow-y-auto scrollbar-hide divide-y divide-[#E2E8F0]">
                      {steps.map((step, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2.5 px-3 py-2 hover:bg-[#F8FAFC] transition-colors"
                        >
                          {step.status === 'completed' ? (
                            step.title?.startsWith('Create') ? (
                              <FileEdit size={13} className="text-[#16A34A] flex-shrink-0" />
                            ) : (
                              <CheckCircle2 size={13} className="text-[#16A34A] flex-shrink-0" />
                            )
                          ) : step.status === 'in-progress' ? (
                            <div className="w-3 h-3 rounded-full border-2 border-[#4F46E5] border-t-transparent animate-spin flex-shrink-0" />
                          ) : (
                            <Circle size={13} className="text-[#64748B] flex-shrink-0" />
                          )}

                          <span className="text-xs text-[#0F172A] font-medium flex-shrink-0">
                            {step.title?.startsWith('Create') ? 'Wrote' : step.title?.split(' ')[0] || 'Step'}
                          </span>

                          {step.path ? (
                            <button
                              type="button"
                              onClick={() => handleOpenStepFile(step.path)}
                              className="text-xs bg-[#E0F2FE] hover:bg-[#4F46E5] text-[#1E40AF] hover:text-white px-2 py-0.5 rounded font-mono truncate transition-colors cursor-pointer"
                            >
                              {step.path}
                            </button>
                          ) : (
                            step.title && (
                              <span className="text-xs text-[#64748B] truncate">
                                {step.title}
                              </span>
                            )
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {completedSteps === totalSteps && totalSteps > 0 && (
                  <div className="px-3 py-2 rounded-xl bg-[#16A34A]/10 border border-[#16A34A]/20 text-xs text-[#16A34A] font-medium">
                    Build complete — inspect code or switch to Preview.
                  </div>
                )}
              </div>
            )}

            {chatHistory.length > 1 && (
              <div className="space-y-3 border-t border-[#E2E8F0] pt-4">
                {chatHistory.slice(1).map((msg, i) => (
                  <div
                    key={i}
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    {msg.role === 'user' ? (
                      <div className="bg-[#E0F2FE] border border-[#E2E8F0] rounded-2xl rounded-tr-sm p-3 max-w-[90%] text-[#0F172A] text-sm font-medium">
                        {msg.content}
                      </div>
                    ) : (
                      <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl rounded-tl-sm p-3 max-w-[90%] text-[#0F172A] text-sm">
                        {msg.content}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Chat Input Area */}
          <div className="p-3 border-t border-[#E2E8F0] bg-[#F8FAFC]">
            <div className="bg-[#FFFFFF] border border-[#E2E8F0] focus-within:border-[#4F46E5] rounded-xl p-3 flex flex-col gap-2 shadow-xs transition-colors">
              <label htmlFor="builder-followup" className="sr-only">
                Ask DevPilot to modify the code
              </label>
              <textarea
                id="builder-followup"
                value={userPrompt}
                onChange={(e) => setUserPrompt(e.target.value)}
                placeholder="Ask DevPilot to update the website..."
                className="w-full h-16 bg-transparent text-[#0F172A] placeholder:text-[#64748B] resize-none px-1 py-0.5 focus:outline-none text-sm font-medium"
                disabled={loading}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                    handleFollowUpChat();
                  }
                }}
              />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Add context"
                    className="p-1.5 hover:bg-[#F8FAFC] rounded-lg text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
                  >
                    <Plus size={14} />
                  </button>
                  <button
                    type="button"
                    className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-[#F8FAFC] text-xs font-mono text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
                  >
                    Standard
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline-flex items-center gap-1 text-xs font-mono text-[#64748B]">
                    <Clock size={12} /> Ctrl+Enter
                  </span>
                  <button
                    type="button"
                    aria-label="Send follow-up prompt"
                    onClick={handleFollowUpChat}
                    disabled={!userPrompt.trim() || loading}
                    className="w-8 h-8 rounded-lg bg-[#4F46E5] hover:bg-[#4338CA] flex items-center justify-center text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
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
        </section>

        {/* ── Panel 2 (Middle): Persistent File Explorer ─────────── */}
        <aside
          aria-label="Project files"
          className={`${
            mobilePanel === 'files' ? 'flex' : 'hidden'
          } ${
            showFileExplorer ? 'lg:flex' : 'lg:hidden'
          } w-full lg:w-[230px] xl:w-[250px] flex-shrink-0 bg-[#FFFFFF] lg:rounded-2xl lg:border lg:border-[#E2E8F0] lg:shadow-sm flex-col overflow-hidden`}
        >
          <FileExplorer
            files={files}
            selectedFile={selectedFile}
            onFileClick={handleSelectFile}
          />
        </aside>

        {/* ── Panel 3 (Right): Code Editor & Website Preview ───── */}
        <main
          aria-label="Code editor and website preview"
          className={`${
            mobilePanel === 'workspace' ? 'flex' : 'hidden'
          } lg:flex flex-1 min-w-0 bg-[#FFFFFF] lg:rounded-2xl lg:border lg:border-[#E2E8F0] lg:shadow-sm flex-col overflow-hidden`}
        >
          <TabView
            activeTab={activeTab}
            onTabChange={setActiveTab}
            files={files}
            selectedFile={selectedFile}
            onFileClick={handleSelectFile}
            webContainer={webcontainer}
            onCodeChange={handleCodeChange}
            showFileExplorer={showFileExplorer}
            onToggleFileExplorer={() => setShowFileExplorer((prev) => !prev)}
          />
        </main>
      </div>
    </div>
  );
}
