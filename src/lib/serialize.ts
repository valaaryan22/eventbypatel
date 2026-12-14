import { IUser, IService, IBooking, IGallery, IContactMessage } from './models';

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

export function serializeService(service: IService) {
  return {
    id: service._id.toString(),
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

  return {
    id: booking._id.toString(),
    user_id: booking.user_id ? booking.user_id.toString() : null,
    service_id: populatedService ? populatedService.id : String(booking.service_id),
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

export function serializeGallery(item: IGallery) {
  return {
    id: item._id.toString(),
    title: item.title ?? null,
    image_url: item.image_url,
    created_at: item.created_at,
  };
}

export function serializeContact(msg: IContactMessage) {
  return {
    id: msg._id.toString(),
    name: msg.name,
    email: msg.email,
    phone: msg.phone ?? null,
    message: msg.message,
    created_at: msg.created_at,
  };
}
