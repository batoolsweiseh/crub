import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { writeFile } from 'fs/promises'
import path from 'path'

export async function GET() {
    try {
        const products = await prisma.product.findMany({
            orderBy: { createdAt: 'desc' },
        })
        return NextResponse.json(products)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 })
    }
}

export async function POST(request: Request) {
    try {
        const formData = await request.formData()
        const name = formData.get('name') as string
        const priceStr = formData.get('price') as string
        const description = formData.get('description') as string
        const image = formData.get('image') as File | string | null
        
        // Basic validation
        if (!name || !priceStr || !description) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        const price = parseFloat(priceStr)
        if (isNaN(price)) {
            return NextResponse.json({ error: 'Invalid price format' }, { status: 400 })
        }

        let imagePath = null
        if (image && typeof image !== 'string') {
            const bytes = await image.arrayBuffer()
            const buffer = Buffer.from(bytes)
            const filename = `${Date.now()}-${image.name.replace(/\s+/g, '-')}`
            const p = path.join(process.cwd(), 'public', 'uploads', filename)
            await writeFile(p, buffer)
            imagePath = `/uploads/${filename}`
        } else if (typeof image === 'string') {
            imagePath = image
        }

        const product = await prisma.product.create({
            data: {
                name,
                price,
                description,
                image: imagePath,
            } as any,
        })
        return NextResponse.json(product)
    } catch (error) {
        console.error('Failed to create product:', error)
        return NextResponse.json({ error: 'Failed to create product' }, { status: 500 })
    }
}
