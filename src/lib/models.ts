import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
  email: string;
  username: string;
  hashed_password: string;
  phone_number?: string | null;
  profile_photo?: string | null;
  notification_email: boolean;
  notification_sms: boolean;
  is_active: boolean;
  is_superuser: boolean;
  created_at: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, index: true },
    username: { type: String, required: true, unique: true, index: true },
    hashed_password: { type: String, required: true },
    phone_number: { type: String, default: null },
    profile_photo: { type: String, default: null },
    notification_email: { type: Boolean, default: true },
    notification_sms: { type: Boolean, default: false },
    is_active: { type: Boolean, default: true },
    is_superuser: { type: Boolean, default: false },
    created_at: { type: Date, default: Date.now },
  },
  {
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = ret._id?.toString();
        delete ret.__v;
        delete ret.hashed_password;
        return ret;
      },
    },
  }
);

export interface IService extends Document {
  name: string;
  description?: string | null;
  price: number;
  image_url?: string | null;
  category?: string;
  created_at: Date;
}

const ServiceSchema = new Schema<IService>(
  {
    name: { type: String, required: true, index: true },
    description: { type: String, default: null },
    price: { type: Number, required: true },
    image_url: { type: String, default: null },
    category: { type: String, default: 'General', index: true },
    created_at: { type: Date, default: Date.now },
  },
  {
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = ret._id?.toString();
        delete ret.__v;
        return ret;
      },
    },
  }
);

export interface IBooking extends Document {
  user_id?: mongoose.Types.ObjectId | null;
  service_id: mongoose.Types.ObjectId;
  customer_name?: string | null;
  customer_phone?: string | null;
  customer_email?: string | null;
  event_date: Date;
  time?: string | null;
  location?: string | null;
  package?: string | null;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  special_requests?: string | null;
  created_at: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    user_id: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    service_id: { type: Schema.Types.ObjectId, ref: 'Service', required: true },
    customer_name: { type: String, default: null },
    customer_phone: { type: String, default: null },
    customer_email: { type: String, default: null },
    event_date: { type: Date, required: true },
    time: { type: String, default: null },
    location: { type: String, default: null },
    package: { type: String, default: null },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'pending',
    },
    special_requests: { type: String, default: null },
    created_at: { type: Date, default: Date.now },
  },
  {
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = ret._id?.toString();
        if (ret.user_id && typeof ret.user_id === 'object' && '_id' in ret.user_id) {
          ret.user_id = (ret.user_id as { _id: mongoose.Types.ObjectId })._id.toString();
        } else if (ret.user_id) {
          ret.user_id = ret.user_id.toString();
        }
        delete ret.__v;
        return ret;
      },
    },
  }
);

export interface IGallery extends Document {
  title?: string | null;
  image_url: string;
  created_at: Date;
}

const GallerySchema = new Schema<IGallery>(
  {
    title: { type: String, default: null },
    image_url: { type: String, required: true },
    created_at: { type: Date, default: Date.now },
  },
  {
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = ret._id?.toString();
        delete ret.__v;
        return ret;
      },
    },
  }
);

export interface IContactMessage extends Document {
  name: string;
  email: string;
  phone?: string | null;
  message: string;
  status: 'pending' | 'completed';
  responded_at?: Date | null;
  created_at: Date;
}

const ContactMessageSchema = new Schema<IContactMessage>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, index: true },
    phone: { type: String, default: null },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'completed'],
      default: 'pending',
      index: true,
    },
    responded_at: { type: Date, default: null },
    created_at: { type: Date, default: Date.now },
  },
  {
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = ret._id?.toString();
        delete ret.__v;
        return ret;
      },
    },
  }
);

export interface IUserLike extends Document {
  user_id: mongoose.Types.ObjectId;
  image_url: string;
  created_at: Date;
}

const UserLikeSchema = new Schema<IUserLike>(
  {
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    image_url: { type: String, required: true },
    created_at: { type: Date, default: Date.now },
  },
  {
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = ret._id?.toString();
        if (ret.user_id) {
          ret.user_id = ret.user_id.toString();
        }
        delete ret.__v;
        return ret;
      },
    },
  }
);

UserLikeSchema.index({ user_id: 1, image_url: 1 }, { unique: true });

export interface IReview extends Document {
  user_id?: mongoose.Types.ObjectId | null;
  name: string;
  event_type: string;
  rating: number;
  comment: string;
  is_approved: boolean;
  created_at: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    user_id: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    name: { type: String, required: true, trim: true },
    event_type: { type: String, default: 'Wedding', trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
    is_approved: { type: Boolean, default: true },
    created_at: { type: Date, default: Date.now },
  },
  {
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = ret._id?.toString();
        if (ret.user_id) {
          ret.user_id = ret.user_id.toString();
        }
        delete ret.__v;
        return ret;
      },
    },
  }
);

if (process.env.NODE_ENV !== 'production') {
  if (mongoose.models.Booking && !mongoose.models.Booking.schema.path('customer_name')) {
    delete mongoose.models.Booking;
  }
  if (mongoose.models.ContactMessage && !mongoose.models.ContactMessage.schema.path('status')) {
    delete mongoose.models.ContactMessage;
  }
}

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export const Service: Model<IService> =
  mongoose.models.Service || mongoose.model<IService>('Service', ServiceSchema);

export const Booking: Model<IBooking> =
  mongoose.models.Booking || mongoose.model<IBooking>('Booking', BookingSchema);

export const Gallery: Model<IGallery> =
  mongoose.models.Gallery || mongoose.model<IGallery>('Gallery', GallerySchema);

export const ContactMessage: Model<IContactMessage> =
  mongoose.models.ContactMessage ||
  mongoose.model<IContactMessage>('ContactMessage', ContactMessageSchema);

export const UserLike: Model<IUserLike> =
  mongoose.models.UserLike || mongoose.model<IUserLike>('UserLike', UserLikeSchema);

export const Review: Model<IReview> =
  mongoose.models.Review || mongoose.model<IReview>('Review', ReviewSchema);
