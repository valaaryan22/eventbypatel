import { IUser, IService, IBooking, IGallery, IContactMessage, IReview } from './models';

export function serializeUser(user: IUser) {
  return {
    id: user._id.toString(),
    email: user.email,
    username: user.username,
    phone_number: user.phone_number ?? null,
    profile_photo: user.profile_photo ?? null,
    notification_email: user.notification_email,
    notification_sms: user.notification_sms,
    is_active: user.is_active,
    is_superuser: user.is_superuser,
    created_at: user.created_at,
  };
}

type ServiceLike =
  | IService
  | {
      _id: { toString(): string } | string;
      name: string;
      description?: string | null;
      price: number;
      image_url?: string | null;
      category?: string;
      created_at: Date | string;
    };

export function serializeService(service: ServiceLike) {
  return {
    id: typeof service._id === 'string' ? service._id : service._id.toString(),
    name: service.name,
    description: service.description ?? null,
    price: service.price,
    image_url: service.image_url ?? null,
    category: service.category ?? 'General',
    created_at: service.created_at,
  };
}

export function serializeBooking(booking: IBooking) {
  const rawService = booking.service_id as unknown;
  const populatedService =
    rawService && typeof rawService === 'object' && 'name' in rawService
      ? serializeService(rawService as IService)
      : null;

  const rawUser = booking.user_id as unknown;
  const populatedUser =
    rawUser && typeof rawUser === 'object' && 'username' in rawUser
      ? {
          id: (rawUser as IUser)._id.toString(),
          username: (rawUser as IUser).username,
          email: (rawUser as IUser).email,
          phone_number: (rawUser as IUser).phone_number ?? null,
        }
      : null;

  return {
    id: booking._id.toString(),
    user_id: populatedUser
      ? populatedUser.id
      : booking.user_id
        ? booking.user_id.toString()
        : null,
    user: populatedUser,
    service_id: populatedService ? populatedService.id : String(booking.service_id),
    customer_name: booking.customer_name ?? populatedUser?.username ?? null,
    customer_phone: booking.customer_phone ?? populatedUser?.phone_number ?? null,
    customer_email: booking.customer_email ?? populatedUser?.email ?? null,
    event_date: booking.event_date,
    time: booking.time ?? null,
    location: booking.location ?? null,
    package: booking.package ?? null,
    status: booking.status,
    special_requests: booking.special_requests ?? null,
    created_at: booking.created_at,
    service: populatedService,
  };
}

type GalleryLike =
  | IGallery
  | {
      _id: { toString(): string } | string;
      title?: string | null;
      image_url: string;
      created_at: Date | string;
    };

export function serializeGallery(item: GalleryLike) {
  return {
    id: typeof item._id === 'string' ? item._id : item._id.toString(),
    title: item.title ?? null,
    image_url: item.image_url,
    created_at: item.created_at,
  };
}

type ContactLike =
  | IContactMessage
  | {
      _id: { toString(): string } | string;
      name: string;
      email: string;
      phone?: string | null;
      message: string;
      status?: 'pending' | 'completed';
      responded_at?: Date | string | null;
      created_at: Date | string;
    };

export function serializeContact(msg: ContactLike) {
  return {
    id: typeof msg._id === 'string' ? msg._id : msg._id.toString(),
    name: msg.name,
    email: msg.email,
    phone: msg.phone ?? null,
    message: msg.message,
    status: msg.status || 'pending',
    responded_at: msg.responded_at ?? null,
    created_at: msg.created_at,
  };
}

type ReviewLike =
  | IReview
  | {
      _id: { toString(): string } | string;
      user_id?: { toString(): string } | string | null;
      name: string;
      event_type: string;
      rating: number;
      comment: string;
      is_approved?: boolean;
      created_at: Date | string;
    };

export function serializeReview(review: ReviewLike) {
  return {
    id: typeof review._id === 'string' ? review._id : review._id.toString(),
    user_id: review.user_id
      ? typeof review.user_id === 'string'
        ? review.user_id
        : review.user_id.toString()
      : null,
    name: review.name,
    event_type: review.event_type || 'Event',
    rating: Number(review.rating) || 5,
    comment: review.comment,
    created_at: review.created_at,
  };
}
