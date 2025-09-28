import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Video from '@/models/Video';
import { verifyTokenFromHeader } from '@/lib/auth';
import cloudinary from '@/lib/cloudinary';

export const config = { api: { bodyParser: false } };

export async function POST(req) {
  try {
    await connectDB();
    const user = verifyTokenFromHeader(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const formData = await req.formData();
    const file = formData.get('file');
    const title = formData.get('title') || 'Untitled';
    const description = formData.get('description') || '';
    const categories = formData.get('categories') ? formData.get('categories').split(',').map(c => c.trim()) : [];
    const tags = formData.get('tags') ? formData.get('tags').split(',').map(t => t.trim()) : [];

    if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 });

    const arrayBuffer = await file.arrayBuffer();
    const buf = Buffer.from(arrayBuffer);

    const uploaded = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({ 
        resource_type: 'video', 
        folder: 'video_app',
        eager: [
          { width: 300, height: 200, crop: 'fill', quality: 'auto' }
        ]
      }, (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
      stream.end(buf);
    });

    // Get video duration (simplified - in production you'd use ffprobe)
    const duration = uploaded.duration || 0;

    const video = await Video.create({
      title,
      description,
      videoUrl: uploaded.secure_url,
      thumbnailUrl: uploaded.eager?.[0]?.secure_url || uploaded.secure_url,
      publicId: uploaded.public_id,
      duration: Math.round(duration),
      categories,
      tags,
      uploadedBy: user.id
    });

    return NextResponse.json({ video }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
