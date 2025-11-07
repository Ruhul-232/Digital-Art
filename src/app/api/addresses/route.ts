import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Address from '@/lib/models/Address';

// GET /api/addresses - Get all addresses for a user
export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    const userAddresses = await Address.find({ userId });

    return NextResponse.json({
      success: true,
      addresses: userAddresses,
    });
  } catch (error) {
    console.error('Error fetching addresses:', error);
    return NextResponse.json(
      { error: 'Failed to fetch addresses' },
      { status: 500 }
    );
  }
}

// POST /api/addresses - Create a new address
export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();

    const body = await request.json();
    const {
      userId,
      type,
      name,
      phone,
      email,
      addressLine1,
      addressLine2,
      city,
      state,
      pincode,
      country,
      isDefault = false,
    } = body;

    // Validation
    if (!userId || !type || !name || !phone || !addressLine1 || !city || !state || !pincode || !country) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // If setting as default, unset other defaults for this user
    if (isDefault) {
      await Address.updateMany(
        { userId },
        { isDefault: false }
      );
    }

    const newAddress = new Address({
      id: `addr-${Date.now()}`,
      userId,
      type,
      name,
      phone,
      email,
      addressLine1,
      addressLine2,
      city,
      state,
      pincode,
      country,
      isDefault,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    await newAddress.save();

    return NextResponse.json({
      success: true,
      address: newAddress,
    });
  } catch (error) {
    console.error('Error creating address:', error);
    return NextResponse.json(
      { error: 'Failed to create address' },
      { status: 500 }
    );
  }
}

// PUT /api/addresses - Update an address
export async function PUT(request: NextRequest) {
  try {
    await connectToDatabase();

    const body = await request.json();
    const {
      id,
      userId,
      type,
      name,
      phone,
      email,
      addressLine1,
      addressLine2,
      city,
      state,
      pincode,
      country,
      isDefault,
    } = body;

    if (!id || !userId) {
      return NextResponse.json(
        { error: 'Address ID and User ID are required' },
        { status: 400 }
      );
    }

    const address = await Address.findOne({ id, userId });

    if (!address) {
      return NextResponse.json(
        { error: 'Address not found' },
        { status: 404 }
      );
    }

    // If setting as default, unset other defaults for this user
    if (isDefault) {
      await Address.updateMany(
        { userId },
        { isDefault: false }
      );
    }

    const updateData: any = {
      updatedAt: new Date().toISOString(),
    };

    if (type) updateData.type = type;
    if (name) updateData.name = name;
    if (phone) updateData.phone = phone;
    if (email !== undefined) updateData.email = email;
    if (addressLine1) updateData.addressLine1 = addressLine1;
    if (addressLine2 !== undefined) updateData.addressLine2 = addressLine2;
    if (city) updateData.city = city;
    if (state) updateData.state = state;
    if (pincode) updateData.pincode = pincode;
    if (country) updateData.country = country;
    if (isDefault !== undefined) updateData.isDefault = isDefault;

    const updatedAddress = await Address.findOneAndUpdate(
      { id, userId },
      updateData,
      { new: true }
    );

    return NextResponse.json({
      success: true,
      address: updatedAddress,
    });
  } catch (error) {
    console.error('Error updating address:', error);
    return NextResponse.json(
      { error: 'Failed to update address' },
      { status: 500 }
    );
  }
}

// DELETE /api/addresses - Delete an address
export async function DELETE(request: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const userId = searchParams.get('userId');

    if (!id || !userId) {
      return NextResponse.json(
        { error: 'Address ID and User ID are required' },
        { status: 400 }
      );
    }

    const address = await Address.findOneAndDelete({ id, userId });

    if (!address) {
      return NextResponse.json(
        { error: 'Address not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      address,
    });
  } catch (error) {
    console.error('Error deleting address:', error);
    return NextResponse.json(
      { error: 'Failed to delete address' },
      { status: 500 }
    );
  }
}
