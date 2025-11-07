import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Order from '@/lib/models/Order';
import Artwork from '@/lib/models/Artwork';

// GET /api/orders - Get orders for a user
export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const orderId = searchParams.get('orderId');

    if (orderId) {
      // Get specific order
      const order = await Order.findOne({ id: orderId, userId });
      if (!order) {
        return NextResponse.json(
          { error: 'Order not found' },
          { status: 404 }
        );
      }
      return NextResponse.json({
        success: true,
        order,
      });
    }

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined;
    let query = Order.find({ userId }).sort({ createdAt: -1 });

    if (limit) {
      query = query.limit(limit);
    }

    const userOrders = await query;

    return NextResponse.json({
      success: true,
      orders: userOrders,
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

// POST /api/orders - Create a new order
export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();

    const body = await request.json();
    const {
      userId,
      items,
      subtotal,
      tax,
      shipping,
      discount,
      total,
      currency = 'INR',
      paymentMethod,
      shippingAddress,
      billingAddress,
    } = body;

    // Validation
    if (!userId || !items || !subtotal || !total || !paymentMethod || !shippingAddress) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate items and calculate totals
    const orderItems = [];
    for (const item of items) {
      const artwork = await Artwork.findOne({ id: item.artworkId });
      if (!artwork) {
        throw new Error(`Artwork ${item.artworkId} not found`);
      }
      orderItems.push({
        id: `order-item-${Date.now()}-${Math.random()}`,
        artworkId: item.artworkId,
        quantity: item.quantity,
        price: artwork.price,
        title: artwork.title,
        artistId: artwork.artistId,
      });
    }

    const orderId = `ORD-${Date.now()}`;

    const newOrder = new Order({
      id: orderId,
      userId,
      items: orderItems,
      subtotal,
      tax,
      shipping,
      discount,
      total,
      currency,
      status: 'placed',
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
      paymentMethod,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      orderDate: new Date().toISOString(),
      estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      actualDelivery: null,
      trackingNumber: `TN${Date.now()}`,
      notes: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    await newOrder.save();

    return NextResponse.json({
      success: true,
      order: newOrder,
    });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create order' },
      { status: 500 }
    );
  }
}

// PUT /api/orders - Update order (for status updates)
export async function PUT(request: NextRequest) {
  try {
    await connectToDatabase();

    const body = await request.json();
    const {
      orderId,
      userId,
      status,
      paymentStatus,
      trackingNumber,
      notes,
    } = body;

    if (!orderId || !userId) {
      return NextResponse.json(
        { error: 'Order ID and User ID are required' },
        { status: 400 }
      );
    }

    const order = await Order.findOne({ id: orderId, userId });

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    const updateData: any = {
      updatedAt: new Date().toISOString(),
    };

    if (status) updateData.status = status;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (trackingNumber) updateData.trackingNumber = trackingNumber;
    if (notes !== undefined) updateData.notes = notes;

    // If order is delivered, set actual delivery date
    if (status === 'delivered' && !order.actualDelivery) {
      updateData.actualDelivery = new Date().toISOString();
    }

    const updatedOrder = await Order.findOneAndUpdate(
      { id: orderId, userId },
      updateData,
      { new: true }
    );

    return NextResponse.json({
      success: true,
      order: updatedOrder,
    });
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    );
  }
}
