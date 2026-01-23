# Backend Changes for Google Pay Integration

## Summary

Fixed the "You have not purchased this course" error by updating the backend to properly handle Google Pay payments and enrollment.

## Changes Made

### 1. **UserShopController.php** - Enrollment Logic

**File**: `api/myacademy/app/Http/Controllers/UserShopController.php`

**What Changed**:

- Updated `enrollInCourse()` method to accept payment details from the request body
- Added support for Google Pay payment information
- Changed default payment status for paid courses without payment details from `'paid'` to `'pending'`

**Key Updates**:

```php
// Now accepts payment details from Google Pay
if ($request->has('payment_id') && $request->has('amount_paid')) {
    $amountPaid = $request->input('amount_paid');
    $paymentStatus = $request->input('payment_status', 'paid');
    $paymentMethod = $request->input('payment_method', 'google_pay');
    $transactionId = $request->input('payment_id');
}
```

**Request Body Format**:

```json
{
  "payment_id": "pi_xxxxxxxxxxxxx",
  "amount_paid": 10.0,
  "payment_method": "google_pay",
  "payment_status": "paid"
}
```

### 2. **user_api.php** - Removed Middleware

**File**: `api/myacademy/routes/user_api.php`

**What Changed**:

- **REMOVED** the `course.paid` middleware from the enrollment route
- This was causing the chicken-and-egg problem: users couldn't enroll because they hadn't paid, but they couldn't pay without enrolling

**Before**:

```php
Route::post('/courses/{courseId}/enroll', [UserShopController::class, 'enrollInCourse'])->middleware('course.paid');
```

**After**:

```php
Route::post('/courses/{courseId}/enroll', [UserShopController::class, 'enrollInCourse']);
```

### 3. **CoursePaidMiddleware.php** - Better Error Messages

**File**: `api/myacademy/app/Http/Middleware/CoursePaidMiddleware.php`

**What Changed**:

- Improved middleware to distinguish between "not enrolled" and "not paid"
- Now checks enrollment first, then payment status

**Logic Flow**:

1. Check if user is enrolled → If not: "You are not enrolled in this course"
2. Check if payment status is 'paid' → If not: "You have not purchased this course"

## How It Works Now

### For Free Courses:

1. User clicks "Enroll for Free"
2. Backend creates enrollment with `payment_status: 'paid'` and `payment_method: 'Free'`
3. User can immediately access the course

### For Paid Courses:

1. User sees Google Pay button
2. User completes payment via Google Pay
3. Frontend sends enrollment request with payment details:
   ```json
   {
     "payment_id": "pi_1234567890",
     "amount_paid": 10.0,
     "payment_method": "google_pay",
     "payment_status": "paid"
   }
   ```
4. Backend creates enrollment with payment information
5. User can access the course immediately

### For Paid Courses Without Payment (Edge Case):

1. If someone tries to enroll in a paid course without payment details
2. Backend creates enrollment with `payment_status: 'pending'`
3. User will see "You have not purchased this course" when trying to access lessons
4. This prevents unauthorized access while allowing the enrollment record to exist

## Database Schema

The `enrollments` table should have these fields:

- `user_id` - Foreign key to users table
- `course_id` - Foreign key to courses table
- `amount_paid` - Decimal, amount paid for the course
- `payment_status` - Enum: 'pending', 'paid', 'failed', 'refunded', 'canceled'
- `payment_method` - String, e.g., 'google_pay', 'Free', 'Pending Payment'
- `transaction_id` - String, Stripe payment intent ID (nullable)
- `enrolled_at` - Timestamp
- `completed_at` - Timestamp (nullable)

## Testing the Integration

1. **Test Free Course Enrollment**:
   - Navigate to a free course
   - Click "Enroll for Free"
   - Should enroll immediately
   - Should be able to access lessons

2. **Test Paid Course with Google Pay**:
   - Navigate to a paid course
   - See Google Pay button
   - Complete payment
   - Should enroll automatically
   - Should be able to access lessons

3. **Test Access Control**:
   - Try to access a course you're not enrolled in
   - Should see "You are not enrolled in this course"
   - Try to access a paid course with pending payment
   - Should see "You have not purchased this course"

## Important Notes

⚠️ **Security**: The middleware `course.paid` is still active on learning routes (lesson access). It was only removed from the enrollment route.

✅ **Payment Verification**: The backend now properly stores payment information for audit and verification purposes.

✅ **Free Courses**: Free courses work seamlessly with `payment_status: 'paid'` and `payment_method: 'Free'`.

## Next Steps

1. **Webhook Integration**: Set up Stripe webhooks to handle payment confirmations asynchronously
2. **Payment Verification**: Add server-side payment verification before enrollment
3. **Refund Handling**: Implement refund logic that updates enrollment status
4. **Admin Dashboard**: Create admin interface to view and manage enrollments and payments
5. **Email Notifications**: Send confirmation emails after successful enrollment

## Troubleshooting

**Issue**: Still getting "You have not purchased this course"
**Solution**: Check that the enrollment was created with `payment_status: 'paid'`

**Issue**: Payment succeeds but enrollment fails
**Solution**: Check the frontend console and backend logs for error messages

**Issue**: Can't access lessons after enrollment
**Solution**: Verify that `payment_status` in the database is set to `'paid'`
