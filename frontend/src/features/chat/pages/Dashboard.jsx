import React, { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { useDispatch, useSelector } from 'react-redux'
import { useChat } from '../hooks/useChat'
import { useAuth } from '../../auth/hook/useAuth'
import { setCurrentChatId } from '../chat.slice'
import remarkGfm from 'remark-gfm'

const Dashboard = () => {
  const chat = useChat()
  const { handleLogout } = useAuth()
  const { handleDeleteChat } = useChat()
  const dispatch = useDispatch()

  const [chatInput, setChatInput] = useState('')
  const [highlightChat, setHighlightChat] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const messagesEndRef = useRef(null)

  const chats = useSelector((state) => state.chat.chats)
  const user = useSelector((state) => state.auth.user?.username || 'User')
  const userEmail = useSelector((state) => state.auth.user?.email || '')
  const isLoading = useSelector((state) => state.chat.isLoading)

  const firstLetterOfUser = (userEmail || user).charAt(0).toUpperCase()
  const newUser = user.charAt(0).toUpperCase() + user.slice(1)

  const currentChatId = useSelector((state) => state.chat.currentChatId)
  const currentMessages = chats[currentChatId]?.messages || []

  useEffect(() => {
    async function init() {
      chat.initializeSocketConnection()
      await chat.handleGetChats()
    }
    init()
  }, [])

  useEffect(() => {
    setHighlightChat(currentChatId)
    if (currentChatId) {
      openChat(currentChatId)
    }
  }, [currentChatId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [currentMessages.length, isLoading])

  const handleSubmitMessage = (e) => {
    e.preventDefault()

    const trimmedMessage = chatInput.trim()
    if (!trimmedMessage || isLoading) {
      return
    }

    chat.handleSendMessage({ message: trimmedMessage, chatId: currentChatId })
    setChatInput('')
  }

  const openChat = (chatId) => {
    if (!chatId) return
    chat.handleOpenchat(chatId, chats)
  }

  const handleNewChat = () => {
    dispatch(setCurrentChatId(null))
    setHighlightChat(null)
    setSidebarOpen(false)
  }

  const handleSelectChat = (chatId) => {
    openChat(chatId)
    setHighlightChat(chatId)
    setSidebarOpen(false)
  }

  return (
    <div
      className="flex h-[100dvh] w-full bg-[#0a0a0a] text-[#e8e6e0] overflow-hidden relative"
      style={{ fontFamily: "'Sora', sans-serif" }}
    >
      {/* ── Mobile Sidebar Backdrop ── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-[2px] md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ── Sidebar ── */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[272px] sm:w-72 md:static md:w-64 lg:w-72 shrink-0 flex flex-col bg-[#111111] border-r border-[#2a2a2a] transition-transform duration-200 ease-out md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-[#2a2a2a]">
          <div className="flex items-center gap-2">
            <i className="ri-perplexity-line text-lg text-[#d4a853]" />
            <span className="text-[15px] font-semibold tracking-tight">Perplexity</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-[30px] h-[30px] rounded-full bg-[#d4a853] flex items-center justify-center text-[12px] font-semibold text-[#1a1200] select-none">
              {firstLetterOfUser}
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="md:hidden w-8 h-8 flex items-center justify-center rounded-lg text-[#888] hover:text-[#e8e6e0] hover:bg-[#1e1e1e] transition cursor-pointer"
              aria-label="Close sidebar"
            >
              <i className="ri-close-line text-lg" />
            </button>
          </div>
        </div>

        {/* Chat list */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-2.5 py-2 space-y-1">
          {/* New chat */}
          <div className="py-2">
            <button
              type="button"
              onClick={handleNewChat}
              className="w-full flex items-center cursor-pointer gap-2 rounded-[10px] px-3 py-2.5 text-[12.5px] text-[#bbb] border border-[#2a2a2a] hover:bg-[#1a1a1a] hover:text-[#e8e6e0] transition"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              New chat
            </button>
          </div>

          <p className="ml-2 text-[11px] uppercase tracking-wider text-[#666] mt-2 mb-2">
            Chat history
          </p>

          {Object.values(chats).length === 0 ? (
            <p className="px-3 py-2 text-xs text-[#555]">No chats yet</p>
          ) : (
            Object.values(chats)
              .reverse()
              .map((item) => (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleSelectChat(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      handleSelectChat(item.id)
                    }
                  }}
                  className={`group w-full text-left rounded-[10px] px-3 py-2 cursor-pointer flex items-center justify-between gap-2 text-[12.5px] border transition ${
                    highlightChat === item.id
                      ? 'bg-[#1a1a1a] border-[#2a2a2a] text-[#e8e6e0]'
                      : 'bg-transparent border-transparent text-[#888] hover:bg-[#161616] hover:text-[#ccc]'
                  }`}
                >
                  <span className="truncate flex-1">{item.title}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDeleteChat(item.id)
                    }}
                    className="opacity-70 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 text-[#666] hover:text-red-400 transition shrink-0 cursor-pointer"
                    aria-label={`Delete ${item.title}`}
                  >
                    <i className="ri-delete-bin-line" />
                  </button>
                </div>
              ))
          )}
        </div>

        {/* User footer */}
        <div className="px-3 py-3 border-t border-[#2a2a2a]">
          <div className="w-full flex items-center justify-between gap-2 rounded-[10px] px-2 py-1.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-6 h-6 rounded-full bg-[#d4a853] shrink-0 flex items-center justify-center text-[11px] font-semibold text-[#1a1200] select-none">
                {firstLetterOfUser}
              </div>
              <p className="text-sm text-[#ccc] truncate">{newUser}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="p-1.5 rounded-lg cursor-pointer active:scale-[.95] text-[#666] hover:text-[#e8e6e0] hover:bg-[#1a1a1a] transition shrink-0"
              aria-label="Log out"
              title="Log out"
            >
              <i className="ri-shut-down-line text-base" />
            </button>
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="flex flex-col flex-1 min-w-0 bg-[#0a0a0a]">
        {/* Mobile Top Bar */}
        <header className="flex md:hidden items-center justify-between px-3 py-2.5 border-b border-[#2a2a2a] bg-[#111111] shrink-0">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="w-9 h-9 flex items-center justify-center rounded-lg text-[#ccc] hover:bg-[#1e1e1e] transition cursor-pointer"
            aria-label="Open chat history"
          >
            <i className="ri-menu-2-line text-xl" />
          </button>

          <div className="flex items-center gap-1.5 min-w-0">
            <i className="ri-perplexity-line text-base text-[#d4a853]" />
            <span className="text-sm font-semibold tracking-tight truncate">
              {currentChatId && chats[currentChatId]?.title
                ? chats[currentChatId].title
                : 'Perplexity'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleNewChat}
            className="w-9 h-9 flex items-center justify-center rounded-lg text-[#ccc] hover:bg-[#1e1e1e] transition cursor-pointer"
            aria-label="New chat"
          >
            <i className="ri-add-line text-xl" />
          </button>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-3 sm:px-6 md:px-8 py-4 sm:py-6">
          <div className="max-w-3xl mx-auto w-full flex flex-col min-h-full space-y-4">
            {!currentChatId && !isLoading && (
              <div className="flex-1 flex items-center justify-center text-center py-12 px-4">
                <div className="flex flex-col items-center gap-2.5 max-w-md">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#141414] border border-[#2a2a2a] flex items-center justify-center mb-1">
                    <i className="ri-perplexity-line text-3xl sm:text-4xl text-[#d4a853]" />
                  </div>
                  <p className="text-2xl sm:text-3xl font-medium text-[#e8e6e0] tracking-tight">
                    What do you want to know?
                  </p>
                  <p className="text-sm sm:text-base text-[#666]">
                    Ask anything — I&apos;ll find the answer.
                  </p>
                </div>
              </div>
            )}

            {currentMessages.map((message, i) => (
              <div
                key={i}
                className={`max-w-[92%] sm:max-w-[85%] min-w-0 w-fit rounded-2xl px-4 py-3 text-[13.5px] sm:text-[15px] leading-relaxed break-words overflow-hidden ${
                  message.role === 'user'
                    ? 'ml-auto rounded-br-none bg-white/12 text-white'
                    : 'mr-auto text-white/90 bg-transparent px-1 sm:px-2'
                }`}
              >
                {message.role === 'user' ? (
                  <p className="whitespace-pre-wrap">{message.content}</p>
                ) : (
                  <ReactMarkdown
                    components={{
                      p: ({ children }) => <p className="mb-2.5 last:mb-0">{children}</p>,
                      ul: ({ children }) => <ul className="mb-2.5 list-disc pl-5 space-y-1">{children}</ul>,
                      ol: ({ children }) => <ol className="mb-2.5 list-decimal pl-5 space-y-1">{children}</ol>,
                      h1: ({ children }) => <h1 className="text-lg sm:text-xl font-semibold mb-2 mt-3 first:mt-0">{children}</h1>,
                      h2: ({ children }) => <h2 className="text-base sm:text-lg font-semibold mb-2 mt-3 first:mt-0">{children}</h2>,
                      h3: ({ children }) => <h3 className="text-sm sm:text-base font-semibold mb-1.5 mt-2 first:mt-0">{children}</h3>,
                      a: ({ href, children }) => (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#d4a853] underline underline-offset-2 hover:text-[#e4bc6f] break-all"
                        >
                          {children}
                        </a>
                      ),
                      code: ({ children, className }) =>
                        className ? (
                          <code className={`${className} text-xs sm:text-[13px]`}>{children}</code>
                        ) : (
                          <code className="rounded bg-white/10 px-1.5 py-0.5 text-[0.88em] break-all">
                            {children}
                          </code>
                        ),
                      pre: ({ children }) => (
                        <pre className="mb-3 overflow-x-auto custom-scrollbar rounded-xl bg-[#141414] border border-[#262626] p-3 text-xs sm:text-[13px]">
                          {children}
                        </pre>
                      ),
                      table: ({ children }) => (
                        <div className="mb-3 overflow-x-auto custom-scrollbar rounded-lg border border-[#262626]">
                          <table className="w-full text-left text-xs sm:text-sm border-collapse">{children}</table>
                        </div>
                      ),
                      th: ({ children }) => (
                        <th className="border-b border-[#262626] bg-[#161616] px-3 py-2 font-medium">{children}</th>
                      ),
                      td: ({ children }) => (
                        <td className="border-b border-[#1f1f1f] px-3 py-2">{children}</td>
                      ),
                    }}
                    remarkPlugins={[remarkGfm]}
                  >
                    {message.content}
                  </ReactMarkdown>
                )}
              </div>
            ))}

            {/* AI thinking animation */}
            {isLoading && (
              <div className="mr-auto max-w-[92%] sm:max-w-[85%] w-fit">
                <div className="flex items-center gap-3 rounded-2xl px-2 py-3 bg-transparent">
                  {/* Animated orb */}
                  <div className="relative w-7 h-7 shrink-0">
                    <div className="absolute inset-0 rounded-full bg-[#d4a853] opacity-20 animate-ping" />
                    <div className="absolute inset-1 rounded-full bg-[#d4a853] opacity-60 animate-pulse" />
                    <div className="absolute inset-2 rounded-full bg-[#d4a853]" />
                  </div>

                  {/* Thinking text & shimmer bar */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-1 text-[13px] text-[#888]">
                      <span>{currentChatId ? 'Thinking' : 'Loading chats'}</span>
                      <span className="flex gap-[3px] ml-1">
                        <span
                          className="w-[5px] h-[5px] rounded-full bg-[#d4a853] animate-bounce"
                          style={{ animationDelay: '0ms' }}
                        />
                        <span
                          className="w-[5px] h-[5px] rounded-full bg-[#d4a853] animate-bounce"
                          style={{ animationDelay: '150ms' }}
                        />
                        <span
                          className="w-[5px] h-[5px] rounded-full bg-[#d4a853] animate-bounce"
                          style={{ animationDelay: '300ms' }}
                        />
                      </span>
                    </div>

                    <div className="w-36 sm:w-48 h-[4px] rounded-full bg-[#1e1e1e] overflow-hidden">
                      <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-[#d4a853] to-transparent animate-shimmer" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input bar */}
        <div className="px-3 sm:px-6 md:px-8 pb-3 sm:pb-4 pt-2 sm:pt-3 border-t border-[#2a2a2a] bg-[#111111] shrink-0">
          <div className="max-w-3xl mx-auto w-full">
            <form
              className="flex items-center gap-2 bg-[#1a1a1a] border border-[#2a2a2a] focus-within:border-[#d4a853]/50 rounded-xl px-3 sm:px-4 py-1.5 transition"
              onSubmit={handleSubmitMessage}
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask anything..."
                className="flex-1 min-w-0 bg-transparent border-none outline-none text-[13.5px] sm:text-[14px] text-[#e8e6e0] placeholder-[#555] py-1.5"
                style={{ fontFamily: 'inherit' }}
              />
              <button
                type="submit"
                disabled={!chatInput.trim() || isLoading}
                className="w-9 h-9 rounded-lg cursor-pointer bg-[#d4a853] hover:bg-[#e0b662] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center shrink-0 transition"
                aria-label="Send message"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#1a1200"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="12" y1="19" x2="12" y2="5" />
                  <polyline points="5 12 12 5 19 12" />
                </svg>
              </button>
            </form>
            <p className="text-[10.5px] sm:text-[11px] text-[#555] text-center mt-2">
              Perplexity can make mistakes. Always verify important information.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}

export default Dashboard
