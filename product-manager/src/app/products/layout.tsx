import React from 'react'
import Link from 'next/link'
import { Package } from 'lucide-react'
import { ToastProvider } from '@/context/ToastContext'

export default function ProductsLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <ToastProvider>
            <div className="min-h-screen bg-slate-50">
                <nav className="bg-white border-b border-slate-200 sticky top-0 z-10">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex justify-between h-16 items-center">
                            <Link href="/products" className="flex items-center gap-2 text-indigo-600 font-bold text-xl">
                                <Package className="w-6 h-6" />
                                <span>ProductManager</span>
                            </Link>
                        </div>
                    </div>
                </nav>
                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {children}
                </main>
            </div>
        </ToastProvider>
    )
}
