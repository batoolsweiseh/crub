'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Loader2, Save, Image as ImageIcon, Upload, X } from 'lucide-react'
import Link from 'next/link'
import { Product } from '@/types'
import { useToast } from '@/context/ToastContext'

interface ProductFormProps {
    initialData?: Product
    isEditing?: boolean
}

export default function ProductForm({ initialData, isEditing = false }: ProductFormProps) {
    const router = useRouter()
    const { showToast } = useToast()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [formData, setFormData] = useState({
        name: initialData?.name || '',
        price: initialData?.price || '',
        description: initialData?.description || '',
        image: initialData?.image || '',
    })
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [previewUrl, setPreviewUrl] = useState<string>(initialData?.image || '')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)

        try {
            const url = isEditing ? `/api/products/${initialData?.id}` : '/api/products'
            const method = isEditing ? 'PUT' : 'POST'

            const submitData = new FormData()
            submitData.append('name', formData.name)
            submitData.append('price', formData.price.toString())
            submitData.append('description', formData.description)
            if (selectedFile) {
                submitData.append('image', selectedFile)
            } else if (formData.image) {
                submitData.append('image', formData.image)
            }

            const res = await fetch(url, {
                method,
                body: submitData,
            })

            if (res.ok) {
                showToast(`Product ${isEditing ? 'updated' : 'created'} successfully!`, 'success')
                router.push('/products')
                router.refresh()
            } else {
                // try to surface message from server
                let msg = 'Something went wrong'
                try {
                    const data = await res.json()
                    if (data?.error) msg = data.error
                } catch {}
                showToast(msg, 'error')
            }
        } catch (error) {
            console.error('Error submitting form:', error)
            showToast('Failed to save product', 'error')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="max-w-2xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-5">
                <Link
                    href="/products"
                    className="p-3 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 transition-all text-slate-500 hover:text-slate-900 shadow-sm active:scale-90"
                >
                    <ArrowLeft className="w-5 h-5" />
                </Link>
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                        {isEditing ? 'Edit Product' : 'Create Product'}
                    </h1>
                    <p className="text-slate-500 mt-1">
                        {isEditing ? 'Modify the existing product specifications.' : 'Enter details for a new inventory item.'}
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="bg-white p-8 md:p-10 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-200/60 space-y-8">
                <div className="space-y-6">
                    <div className="space-y-2.5">
                        <label htmlFor="name" className="text-sm font-bold text-slate-700 ml-1">
                            Product Name
                        </label>
                        <input
                            id="name"
                            type="text"
                            required
                            className="w-full px-5 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-slate-900 placeholder:text-slate-400"
                            placeholder="e.g. Premium Wireless Headphones"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>

                    <div className="space-y-2.5">
                        <label htmlFor="price" className="text-sm font-bold text-slate-700 ml-1">
                            Price (USD)
                        </label>
                        <div className="relative">
                            <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                            <input
                                id="price"
                                type="number"
                                step="0.01"
                                required
                                className="w-full pl-10 pr-5 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-slate-900"
                                placeholder="0.00"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="space-y-2.5">
                        <label htmlFor="description" className="text-sm font-bold text-slate-700 ml-1">
                            Description
                        </label>
                        <textarea
                            id="description"
                            required
                            rows={5}
                            className="w-full px-5 py-3.5 bg-slate-50/50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-slate-900 resize-none placeholder:text-slate-400"
                            placeholder="Provide a detailed description of the product features and specifications..."
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>

                    <div className="space-y-4">
                        <label className="text-sm font-bold text-slate-700 ml-1">
                            Product Image
                        </label>
                        <div className="flex flex-col md:flex-row gap-6">
                            <div className="flex-1">
                                <label 
                                    htmlFor="image-upload"
                                    className="relative flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50 hover:bg-slate-100 hover:border-indigo-400 transition-all cursor-pointer group"
                                >
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                        <Upload className="w-6 h-6 text-slate-400 group-hover:text-indigo-600 transition-colors mb-2" />
                                        <p className="text-xs text-slate-500 font-medium">Click to upload or drag and drop</p>
                                        <p className="text-[10px] text-slate-400 mt-1 uppercase">PNG, JPG or WebP (Max 5MB)</p>
                                    </div>
                                    <input 
                                        id="image-upload" 
                                        type="file" 
                                        className="hidden" 
                                        accept="image/*"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0]
                                            if (file) {
                                                setSelectedFile(file)
                                                setPreviewUrl(URL.createObjectURL(file))
                                            }
                                        }}
                                    />
                                </label>
                            </div>
                            
                            <div className="relative w-full md:w-32 h-32 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden group">
                                {previewUrl ? (
                                    <>
                                        <img 
                                            src={previewUrl} 
                                            alt="Preview" 
                                            className="w-full h-full object-cover transition-transform group-hover:scale-110"
                                            onError={(e) => (e.currentTarget.src = "https://placehold.co/400x400?text=Invalid+File")}
                                        />
                                        <button 
                                            type="button"
                                            onClick={() => {
                                                setSelectedFile(null)
                                                setPreviewUrl('')
                                                setFormData({ ...formData, image: '' })
                                            }}
                                            className="absolute top-1 right-1 p-1.5 bg-white/90 backdrop-blur rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-50 hover:text-rose-600"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    </>
                                ) : (
                                    <div className="flex flex-col items-center gap-1">
                                        <ImageIcon className="w-6 h-6 text-slate-300" />
                                        <span className="text-[10px] text-slate-400 font-semibold">Preview</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="pt-4 flex flex-col sm:flex-row gap-4">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-[2] bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold py-4 px-8 rounded-2xl transition-all shadow-lg shadow-indigo-200 hover:shadow-indigo-300 flex items-center justify-center gap-3 active:scale-[0.98]"
                    >
                        {isSubmitting ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <Save className="w-5 h-5" />
                        )}
                        {isEditing ? 'Update Product' : 'Create Product'}
                    </button>
                    <Link
                        href="/products"
                        className="flex-1 px-8 py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl transition-all text-center active:scale-[0.98]"
                    >
                        Cancel
                    </Link>
                </div>
            </form>
        </div>
    )
}
