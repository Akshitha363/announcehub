export const CATEGORIES = ['General', 'Events', 'Academic', 'Technical', 'Important'];
export const EDITABLE_STATUSES = ['Draft', 'Scheduled', 'Published'];

export function validateAnnouncementForm(values) {
  const errors = {};
  const title = (values.title || '').trim();
  const description = (values.description || '').trim();

  if (!title) {
    errors.title = 'Title is required.';
  } else if (title.length < 3) {
    errors.title = 'Title must be at least 3 characters.';
  } else if (title.length > 150) {
    errors.title = 'Title must not exceed 150 characters.';
  }

  if (!description) {
    errors.description = 'Description is required.';
  } else if (description.length < 10) {
    errors.description = 'Description must be at least 10 characters.';
  } else if (description.length > 5000) {
    errors.description = 'Description must not exceed 5000 characters.';
  }

  if (!values.category || !CATEGORIES.includes(values.category)) {
    errors.category = 'Please select a valid category.';
  }

  if (!values.status || !EDITABLE_STATUSES.includes(values.status)) {
    errors.status = 'Please select a valid status.';
  }

  if (!values.publish_date) {
    errors.publish_date = 'Publication date is required.';
  } else {
    const pubMs = Date.parse(values.publish_date);
    if (Number.isNaN(pubMs)) {
      errors.publish_date = 'Please provide a valid publication date and time.';
    } else {
      const graceNow = Date.now() + 2 * 60 * 1000;
      if (values.status === 'Published' && pubMs > graceNow) {
        errors.publish_date =
          'Published announcements cannot have a future publication date. Choose Scheduled instead.';
      }
    }
  }

  if (values.expiry_date) {
    const expMs = Date.parse(values.expiry_date);
    const pubMs = Date.parse(values.publish_date);
    if (Number.isNaN(expMs)) {
      errors.expiry_date = 'Please provide a valid expiry date and time.';
    } else if (!Number.isNaN(pubMs) && expMs <= pubMs) {
      errors.expiry_date = 'Expiry date must be after the publication date.';
    }
  }

  return errors;
}
