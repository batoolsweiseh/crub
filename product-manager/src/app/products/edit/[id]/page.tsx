'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import ProductForm from '@/components/ProductForm'
import { Product } from '@/types'
import { Loader2 } from 'lucide-react'

export default function EditProductPage() {
    const params = useParams()
    const id = params.id as string
    const [product, setProduct] = useState<Product | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (id) {
            fetch(`/api/products/${id}`)
                .then((res) => res.json())
                .then((data) => {
                    setProduct(data)
                    setLoading(false)
                })
                .catch((err) => {
                    console.error(err)
                    setLoading(false)
                })
        }
    }, [id])

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
                <Loader2 className="w-10 h-10 animate-spin text-indigo-500" />
                <p className="text-slate-500 font-medium">Loading product data...</p>
            </div>
        )
    }

    if (!product) {
        return (
            <div className="text-center py-20">
                <h2 className="text-2xl font-bold text-slate-900">Product not found</h2>
                <p className="text-slate-500 mt-2">The product you are looking for does not exist or has been removed.</p>
            </div>
        )
    }

    return <ProductForm initialData={product} isEditing />
}
