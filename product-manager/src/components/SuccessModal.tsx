'use client'

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, X } from 'lucide-react'

interface SuccessModalProps {
    isOpen: boolean
    onClose: () => void
    title: string
    message: string
}

export default function SuccessModal({
    isOpen,
    onClose,
    title,
    message,
}: SuccessModalProps) {
    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-white rounded-2xl shadow-2xl z-[51] overflow-hidden"
                    >
                        <div className="p-8 text-center">
                            <div className="flex justify-center mb-4">
                                <div className="p-4 bg-emerald-50 rounded-full text-emerald-600">
                                    <CheckCircle className="w-10 h-10" />
                                </div>
                            </div>
                            <h3 className="text-2xl font-bold text-slate-900 mb-2">{title}</h3>
                            <p className="text-slate-500 mb-6">
                                {message}
                            </p>
                            <button
                                onClick={onClose}
                                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 px-6 rounded-xl transition-all shadow-md hover:shadow-lg"
                            >
                                Got it
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}
