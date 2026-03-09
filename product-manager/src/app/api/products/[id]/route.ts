import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { writeFile } from 'fs/promises'
import path from 'path'

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const product = await prisma.product.findUnique({
            where: { id },
        })
        if (!product) {
            return NextResponse.json({ error: 'Product not found' }, { status: 404 })
        }
        return NextResponse.json(product)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 })
    }
}

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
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

        let imagePath = undefined // undefined means don't update DB field if not provided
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

        const product = await prisma.product.update({
            where: { id },
            data: {
                name,
                price,
                description,
                ...(imagePath !== undefined && { image: imagePath }),
            } as any,
        })
        return NextResponse.json(product)
    } catch (error) {
        console.error('Failed to update product:', error)
        return NextResponse.json({ error: 'Failed to update product' }, { status: 500 })
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await prisma.product.delete({
            where: { id },
        })
        return NextResponse.json({ message: 'Product deleted' })
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 })
    }
}
