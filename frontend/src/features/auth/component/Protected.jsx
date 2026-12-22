import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'

const AppLoader = () => {
    const [showWakeHint, setShowWakeHint] = useState(false)

    useEffect(() => {
        const timer = setTimeout(() => {
            setShowWakeHint(true)
        }, 3500)
        return () => clearTimeout(timer)
    }, [])

    return (
        <div
            className="min-h-[100dvh] w-full bg-[#0a0a0a] text-[#e8e6e0] flex flex-col items-center justify-center px-6 relative overflow-hidden"
            style={{ fontFamily: "'Sora', sans-serif" }}
            role="status"
            aria-live="polite"
            aria-label="Loading Perplexity"
        >
            {/* Subtle ambient glow */}
            <div className="pointer-events-none absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#d4a853]/10 blur-3xl" />

            <div className="relative flex flex-col items-center text-center max-w-xs sm:max-w-sm w-full">
                {/* Animated logo mark */}
                <div className="relative flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 mb-6">
                    <span className="absolute inset-0 rounded-full border border-[#d4a853]/30 animate-pulse-ring" />
                    <span
                        className="absolute inset-0 rounded-full border border-t-[#d4a853] border-r-transparent border-b-transparent border-l-transparent animate-spin"
                        style={{ animationDuration: '1.2s' }}
                    />
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#141414] border border-[#2a2a2a] flex items-center justify-center shadow-lg">
                        <i className="ri-perplexity-line text-2xl sm:text-3xl text-[#d4a853]" />
                    </div>
                </div>

                {/* Brand & status */}
                <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-[#e8e6e0]">
                    Perplexity
                </h1>
                <p className="text-xs sm:text-sm text-[#8a8a85] mt-1.5 transition-opacity duration-300">
                    {showWakeHint
                        ? 'Waking up the server, almost ready...'
                        : 'Preparing your workspace...'}
                </p>

                {/* Shimmer progress bar */}
                <div className="w-44 sm:w-56 h-[3px] rounded-full bg-[#1c1c1c] overflow-hidden mt-6">
                    <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-transparent via-[#d4a853] to-transparent animate-shimmer" />
                </div>

                {/* Helpful hint on slow cold starts */}
                {showWakeHint && (
                    <p className="text-[11px] text-[#555552] mt-4 leading-relaxed">
                        First load can take a few extra seconds while the server starts up.
                    </p>
                )}
            </div>
        </div>
    )
}

const Protected = ({ children }) => {
    const user = useSelector((state) => state.auth.user)
    const loading = useSelector((state) => state.auth.loading)

    if (loading) {
        return <AppLoader />
    }

    if (!user) {
        return <Navigate to="/login" replace />
    }

    return children
}

export default Protected
