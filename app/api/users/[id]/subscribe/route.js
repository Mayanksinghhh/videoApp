import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import User from '@/models/User';

export async function POST(request, { params }) {
  try {
    await connectDB();
    
    const { id } = await params;
    const { userId } = await request.json();
    
    // For now, just return a success response
    // In a real app, you'd validate the user token and add the subscription
    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    // Mock subscription logic
    const subscribers = user.subscribers || [];
    const newSubscribers = [...subscribers, userId];
    
    return NextResponse.json({ 
      message: 'Subscribed successfully',
      subscribers: newSubscribers.length
    }, { status: 200 });
  } catch (err) {
    console.error('Subscribe error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    await connectDB();
    
    const { id } = await params;
    const { userId } = await request.json();
    
    // For now, just return a success response
    // In a real app, you'd validate the user token and remove the subscription
    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    // Mock unsubscription logic
    const subscribers = user.subscribers || [];
    const newSubscribers = subscribers.filter(subId => subId !== userId);
    
    return NextResponse.json({ 
      message: 'Unsubscribed successfully',
      subscribers: newSubscribers.length
    }, { status: 200 });
  } catch (err) {
    console.error('Unsubscribe error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
