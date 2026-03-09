'use client'

import React, { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import { Plus, Edit2, Trash2, Search, Loader2, Package, ChevronLeft, ChevronRight } from 'lucide-react'
import { Product } from '@/types'
import { motion, AnimatePresence } from 'framer-motion'
import { useToast } from '@/context/ToastContext'

import ConfirmDeleteModal from '@/components/ConfirmDeleteModal'
import SuccessModal from '@/components/SuccessModal'

const ITEMS_PER_PAGE = 5

export default function ProductListPage() {
    const { showToast } = useToast()
    const [products, setProducts] = useState<Product[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [currentPage, setCurrentPage] = useState(1)
    const [isMounted, setIsMounted] = useState(false)
    const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; product: Product | null }>({
        isOpen: false,
        product: null,
    })
    const [successModal, setSuccessModal] = useState<{ isOpen: boolean; title: string; message: string }>({
        isOpen: false,
        title: '',
        message: '',
    })

    useEffect(() => {
        setIsMounted(true)
        fetchProducts()
    }, [])

    const fetchProducts = async () => {
        setIsLoading(true)
        try {
            const res = await fetch('/api/products')
            const data = await res.json()
            if (Array.isArray(data)) {
                setProducts(data)
            } else {
                setProducts([])
            }
        } catch (error) {
            console.error('Failed to fetch products:', error)
            showToast('Failed to load products', 'error')
        } finally {
            setIsLoading(false)
        }
    }

    const handleDeleteConfirmed = async (id: string, name: string) => {
        try {
            const res = await fetch(`/api/products/${id}`, { method: 'DELETE' })
            if (res.ok) {
                setProducts(products.filter(p => p.id !== id))
                // literal requirement 3.4: "After deletion... a confirmation dialog should appear"
                setSuccessModal({
                    isOpen: true,
                    title: 'Product Deleted',
                    message: `"${name}" has been successfully removed from the inventory.`
                })
            } else {
                showToast('Failed to delete product', 'error')
            }
        } catch (error) {
            console.error('Failed to delete product:', error)
            showToast('An error occurred while deleting', 'error')
        } finally {
            setDeleteModal({ isOpen: false, product: null })
        }
    }

    const openDeleteModal = (product: Product) => {
        setDeleteModal({ isOpen: true, product })
    }

    const closeDeleteModal = () => {
        setDeleteModal({ isOpen: false, product: null })
    }

    // Filter products based on search
    const filteredProducts = useMemo(() => {
        return products.filter(product =>
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.description.toLowerCase().includes(searchTerm.toLowerCase())
        )
    }, [products, searchTerm])

    // Reset page when searching
    useEffect(() => {
        setCurrentPage(1)
    }, [searchTerm])

    // Pagination logic
    const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)
    const paginatedProducts = filteredProducts.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    )

    return (
        <div className="space-y-6 animate-in fade-in duration-700">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Products</h1>
                    <p className="text-slate-500 mt-1">Manage and track your product catalog in real-time.</p>
                </div>
                <Link
                    href="/products/create"
                    className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg active:scale-95"
                >
                    <Plus className="w-5 h-5" />
                    New Product
                </Link>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-5 border-b border-slate-200 bg-slate-50/30">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by name or description..."
                            className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-slate-900 shadow-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50/50 text-slate-500 text-xs font-bold uppercase tracking-widest border-b border-slate-100">
                                <th className="px-6 py-4">Image</th>
                                <th className="px-6 py-4">Product Info</th>
                                <th className="px-6 py-4">Description</th>
                                <th className="px-6 py-4">Price</th>
                                <th className="px-6 py-4">Added On</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            <AnimatePresence mode="popLayout">
                                {isLoading ? (
                                    <motion.tr
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                    >
                                        <td colSpan={6} className="px-6 py-20 text-center text-slate-500">
                                            <div className="flex flex-col items-center gap-3">
                                                <div className="relative">
                                                    <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
                                                    <div className="absolute inset-0 blur-xl bg-indigo-500/20 rounded-full animate-pulse" />
                                                </div>
                                                <span className="font-semibold text-slate-600">Syncing database...</span>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ) : filteredProducts.length === 0 ? (
                                    <motion.tr
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                    >
                                        <td colSpan={6} className="px-6 py-20 text-center text-slate-500">
                                            <div className="flex flex-col items-center gap-3">
                                                <div className="p-4 bg-slate-50 rounded-full">
                                                    <Package className="w-10 h-10 text-slate-300" />
                                                </div>
                                                <div className="space-y-1">
                                                    <span className="block font-bold text-slate-900 text-lg">No products found</span>
                                                    <p className="text-sm text-slate-500 max-w-[200px] mx-auto">Try adjusting your search or add a new product.</p>
                                                </div>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ) : (
                                    paginatedProducts.map((product) => (
                                        <motion.tr
                                            key={product.id}
                                            layout
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            className="hover:bg-indigo-50/30 transition-colors group"
                                        >
                                            <td className="px-6 py-5">
                                                <div className="w-14 h-14 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:scale-105">
                                                    {product.image ? (
                                                        <img 
                                                            src={product.image} 
                                                            alt={product.name} 
                                                            className="w-full h-full object-cover"
                                                            onError={(e) => (e.currentTarget.src = "https://placehold.co/100x100?text=Error")}
                                                        />
                                                    ) : (
                                                        <Package className="w-6 h-6 text-slate-300" />
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{product.name}</div>
                                                <div className="text-[10px] text-slate-400 font-mono mt-0.5 uppercase">ID: {product.id.substring(0, 8)}</div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="text-slate-500 line-clamp-2 max-w-xs text-sm leading-relaxed">{product.description}</div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-bold bg-indigo-50 text-indigo-700">
                                                    ${typeof product.price === 'number' ? product.price.toFixed(2) : product.price}
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 text-slate-500 text-sm font-medium">
                                                {isMounted ? new Date(product.createdAt).toLocaleDateString(undefined, {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric'
                                                }) : '...'}
                                            </td>
                                            <td className="px-6 py-5 text-right">
                                                <div className="flex justify-end gap-1.5 md:opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
                                                    <Link
                                                        href={`/products/edit/${product.id}`}
                                                        className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-white border border-transparent hover:border-indigo-100 rounded-xl transition-all shadow-sm active:scale-95"
                                                        title="Edit"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </Link>
                                                    <button
                                                        onClick={() => openDeleteModal(product)}
                                                        className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-white border border-transparent hover:border-rose-100 rounded-xl transition-all shadow-sm active:scale-95"
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))
                                )}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                {!isLoading && totalPages > 1 && (
                    <div className="p-4 border-t border-slate-100 bg-slate-50/30 flex items-center justify-between">
                        <p className="text-xs font-semibold text-slate-500">
                            Showing <span className="text-slate-900">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to <span className="text-slate-900">{Math.min(currentPage * ITEMS_PER_PAGE, filteredProducts.length)}</span> of <span className="text-slate-900">{filteredProducts.length}</span> results
                        </p>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="p-2 border border-slate-200 rounded-lg hover:bg-white disabled:opacity-50 disabled:hover:bg-transparent transition-colors shadow-sm active:scale-90"
                            >
                                <ChevronLeft className="w-4 h-4 text-slate-600" />
                            </button>
                            {[...Array(totalPages)].map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => setCurrentPage(i + 1)}
                                    className={`w-9 h-9 text-xs font-bold rounded-lg transition-all shadow-sm active:scale-90 ${
                                        currentPage === i + 1 
                                            ? 'bg-indigo-600 text-white shadow-indigo-200' 
                                            : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300'
                                    }`}
                                >
                                    {i + 1}
                                </button>
                            ))}
                            <button
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="p-2 border border-slate-200 rounded-lg hover:bg-white disabled:opacity-50 disabled:hover:bg-transparent transition-colors shadow-sm active:scale-90"
                            >
                                <ChevronRight className="w-4 h-4 text-slate-600" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Modals */}
            <ConfirmDeleteModal
                isOpen={deleteModal.isOpen}
                onClose={closeDeleteModal}
                onConfirm={() => deleteModal.product && handleDeleteConfirmed(deleteModal.product.id, deleteModal.product.name)}
                productName={deleteModal.product?.name || ''}
            />

            <SuccessModal
                isOpen={successModal.isOpen}
                onClose={() => setSuccessModal({ ...successModal, isOpen: false })}
                title={successModal.title}
                message={successModal.message}
            />
        </div>
    )
}
