<!-- components/payments/Gpay.vue -->
<template>
  <div class="gpay-container">
    <!-- Payment Button -->
    <div
      v-show="isGooglePayAvailable && !isProcessing"
      id="payment-request-button"
      ref="buttonContainer"
    ></div>

    <!-- Checking Availability -->
    <div v-if="isCheckingAvailability" class="checking">
      <UIcon name="i-lucide-loader-2" class="animate-spin" />
      <span>Checking Google Pay availability...</span>
    </div>

    <!-- Processing Payment -->
    <div v-if="isProcessing" class="processing">
      <UIcon name="i-lucide-loader-2" class="animate-spin" />
      <span>Processing payment...</span>
    </div>

    <!-- Success Message -->
    <div v-if="successMessage" class="success">
      <UIcon name="i-lucide-check-circle-2" />
      <span>{{ successMessage }}</span>
    </div>

    <!-- Error Message -->
    <p v-if="errorMessage" class="error">
      <UIcon name="i-lucide-alert-circle" />
      <span>{{ errorMessage }}</span>
    </p>

    <!-- Warning Message -->
    <p
      v-if="!isCheckingAvailability && !isGooglePayAvailable && !errorMessage"
      class="warning"
    >
      <UIcon name="i-lucide-info" />
      <span>Google Pay is not available on this device/browser</span>
    </p>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, nextTick } from "vue";
import { loadStripe } from "@stripe/stripe-js";
import { UseEnrollCourse } from "~/composables/shop/useEnrollCourse";

const { enrollCourse } = UseEnrollCourse();

// Props
const props = defineProps({
  amount: {
    type: Number,
    required: true,
  },
  currency: {
    type: String,
    default: "usd",
  },
  orderLabel: {
    type: String,
    default: "Your Order",
  },
  courseId: {
    type: Number,
    required: false,
  },
});

// Emits
const emit = defineEmits([
  "payment-success",
  "payment-failed",
  "payment-processing",
]);

// Composables
const config = useRuntimeConfig();
const apiBaseUrl = config.public.apiBaseUrl;
const accessToken = useCookie("access-token");
const toast = useToast();

// Template ref
const buttonContainer = ref(null);

// Reactive state
const stripe = ref(null);
const elements = ref(null);
const paymentRequest = ref(null);
const isGooglePayAvailable = ref(false);
const isCheckingAvailability = ref(true);
const isProcessing = ref(false);
const errorMessage = ref("");
const successMessage = ref("");

// Computed
const amountInCents = computed(() => {
  return Math.round(props.amount * 100);
});

// Methods
const handlePaymentMethod = async (event) => {
  console.log("Payment method selected:", event);

  isProcessing.value = true;
  errorMessage.value = "";
  successMessage.value = "";

  emit("payment-processing");

  try {
    // Create a PaymentIntent on your server
    console.log("Creating payment intent...");
    const response = await fetch(`${apiBaseUrl}/create-payment-intent`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken.value}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountInCents.value,
        currency: props.currency,
        metadata: {
          courseId: props.courseId,
          orderLabel: props.orderLabel,
        },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.message || "Server error creating PaymentIntent",
      );
    }

    const { clientSecret } = await response.json();
    console.log("Payment intent created, client secret received");

    // Confirm the PaymentIntent using the payment method
    console.log("Confirming payment...");
    const { paymentIntent, error: confirmError } =
      await stripe.value.confirmCardPayment(
        clientSecret,
        { payment_method: event.paymentMethod.id },
        { handleActions: false },
      );

    if (confirmError) {
      console.error("Payment confirmation error:", confirmError);
      throw confirmError;
    }

    console.log("Payment Intent Status:", paymentIntent.status);
    console.log("Full Payment Intent:", paymentIntent);

    // Handle different payment statuses
    if (paymentIntent.status === "succeeded") {
      // Payment successful
      event.complete("success");
      successMessage.value = "Payment successful!";

      toast.add({
        title: "Payment Successful! 🎉",
        description: `Payment ID: ${paymentIntent.id}`,
        icon: "i-lucide-check-circle-2",
        color: "success",
        duration: 5000,
      });

      // Enroll user in the course after successful payment
      if (props.courseId) {
        try {
          console.log("Enrolling user in course:", props.courseId);
          const enrollResponse = await enrollCourse(props.courseId, {
            paymentId: paymentIntent.id,
            amount: paymentIntent.amount / 100, // Convert from cents to dollars
            paymentMethod: "google_pay",
            paymentStatus: "paid",
          });

          if (enrollResponse.status) {
            toast.add({
              title: "Enrolled Successfully! 🎓",
              description: "You can now start learning this course",
              icon: "i-lucide-graduation-cap",
              color: "success",
              duration: 5000,
            });

            // Emit success with detailed payment and enrollment info
            emit("payment-success", {
              paymentIntent,
              paymentId: paymentIntent.id,
              amount: paymentIntent.amount,
              amountReceived: paymentIntent.amount_received,
              currency: paymentIntent.currency,
              status: paymentIntent.status,
              created: paymentIntent.created,
              paymentMethod: paymentIntent.payment_method,
              charges: paymentIntent.charges,
              enrollment: enrollResponse.data,
            });
          } else {
            // Payment succeeded but enrollment failed
            toast.add({
              title: "Enrollment Issue",
              description:
                enrollResponse.message ||
                "Payment successful but enrollment failed. Please contact support.",
              icon: "i-lucide-alert-triangle",
              color: "warning",
              duration: 7000,
            });

            // Still emit success but with enrollment error
            emit("payment-success", {
              paymentIntent,
              paymentId: paymentIntent.id,
              amount: paymentIntent.amount,
              amountReceived: paymentIntent.amount_received,
              currency: paymentIntent.currency,
              status: paymentIntent.status,
              created: paymentIntent.created,
              paymentMethod: paymentIntent.payment_method,
              charges: paymentIntent.charges,
              enrollmentError: enrollResponse.message,
            });
          }
        } catch (enrollError) {
          console.error("Enrollment error:", enrollError);
          toast.add({
            title: "Enrollment Error",
            description:
              "Payment successful but enrollment failed. Please contact support with your payment ID.",
            icon: "i-lucide-alert-triangle",
            color: "warning",
            duration: 7000,
          });

          // Still emit success but with enrollment error
          emit("payment-success", {
            paymentIntent,
            paymentId: paymentIntent.id,
            amount: paymentIntent.amount,
            amountReceived: paymentIntent.amount_received,
            currency: paymentIntent.currency,
            status: paymentIntent.status,
            created: paymentIntent.created,
            paymentMethod: paymentIntent.payment_method,
            charges: paymentIntent.charges,
            enrollmentError: enrollError.message,
          });
        }
      } else {
        // No course ID provided, just emit payment success
        emit("payment-success", {
          paymentIntent,
          paymentId: paymentIntent.id,
          amount: paymentIntent.amount,
          amountReceived: paymentIntent.amount_received,
          currency: paymentIntent.currency,
          status: paymentIntent.status,
          created: paymentIntent.created,
          paymentMethod: paymentIntent.payment_method,
          charges: paymentIntent.charges,
        });
      }
    } else if (paymentIntent.status === "processing") {
      // Payment is processing
      event.complete("success");
      successMessage.value = "Payment is processing...";

      toast.add({
        title: "Payment Processing",
        description:
          "Your payment is being processed. This may take a few moments.",
        icon: "i-lucide-clock",
        color: "warning",
        duration: 5000,
      });

      emit("payment-processing", {
        paymentIntent,
        paymentId: paymentIntent.id,
        status: paymentIntent.status,
      });
    } else if (paymentIntent.status === "requires_action") {
      // Requires additional action (e.g., 3D Secure)
      console.log("Payment requires additional action");

      const { error: actionError } =
        await stripe.value.confirmCardPayment(clientSecret);

      if (actionError) {
        console.error("Action error:", actionError);
        throw actionError;
      }

      // After action, check status again
      const { paymentIntent: updatedIntent } =
        await stripe.value.retrievePaymentIntent(clientSecret);

      if (updatedIntent.status === "succeeded") {
        event.complete("success");
        successMessage.value = "Payment successful!";

        toast.add({
          title: "Payment Successful! 🎉",
          description: "Authentication completed successfully",
          icon: "i-lucide-check-circle-2",
          color: "success",
        });

        emit("payment-success", {
          paymentIntent: updatedIntent,
          paymentId: updatedIntent.id,
          amount: updatedIntent.amount,
          currency: updatedIntent.currency,
          status: updatedIntent.status,
        });
      } else {
        throw new Error(`Payment status: ${updatedIntent.status}`);
      }
    } else if (paymentIntent.status === "requires_payment_method") {
      // Payment failed, needs new payment method
      event.complete("fail");
      throw new Error("Payment failed. Please try a different payment method.");
    } else if (paymentIntent.status === "canceled") {
      // Payment was canceled
      event.complete("fail");
      throw new Error("Payment was canceled.");
    } else {
      // Unknown status
      event.complete("fail");
      throw new Error(`Unexpected payment status: ${paymentIntent.status}`);
    }
  } catch (error) {
    console.error("Payment error:", error);

    event.complete("fail");
    errorMessage.value = error.message || "Payment failed. Please try again.";

    toast.add({
      title: "Payment Failed",
      description: error.message || "An error occurred during payment",
      icon: "i-lucide-alert-circle",
      color: "error",
      duration: 5000,
    });

    emit("payment-failed", {
      error,
      message: error.message,
      code: error.code,
      type: error.type,
    });
  } finally {
    isProcessing.value = false;
  }
};

// Initialize on mount
onMounted(async () => {
  try {
    // Validate amount before proceeding
    if (!props.amount || props.amount <= 0) {
      throw new Error("Amount must be a positive number");
    }

    console.log("Initializing Google Pay with amount:", props.amount);

    // Initialize Stripe
    stripe.value = await loadStripe(config.public.gpayPkTest);

    if (!stripe.value) {
      throw new Error("Failed to load Stripe");
    }

    console.log("Stripe loaded successfully");

    // Create the payment request for Google Pay
    paymentRequest.value = stripe.value.paymentRequest({
      country: "US",
      currency: props.currency,
      total: {
        label: props.orderLabel,
        amount: amountInCents.value,
      },
      requestPayerName: true,
      requestPayerEmail: true,
    });

    // Check if the Payment Request is supported (including Google Pay)
    const result = await paymentRequest.value.canMakePayment();
    console.log("Payment Request availability:", result);

    // result.googlePay will be true if Google Pay is available
    isGooglePayAvailable.value = !!(result && result.googlePay);
    isCheckingAvailability.value = false;

    if (isGooglePayAvailable.value) {
      console.log("Google Pay is available, mounting button...");

      // Wait for DOM to update
      await nextTick();

      // Double-check the element exists
      const element = document.getElementById("payment-request-button");
      if (!element) {
        throw new Error("Payment button container not found in DOM");
      }

      // Create and mount the Payment Request Button Element
      elements.value = stripe.value.elements();
      const paymentRequestButton = elements.value.create(
        "paymentRequestButton",
        {
          paymentRequest: paymentRequest.value,
          style: {
            paymentRequestButton: {
              type: "buy",
              theme: "dark",
              height: "48px",
            },
          },
        },
      );

      // Mount the button
      paymentRequestButton.mount("#payment-request-button");
      console.log("Google Pay button mounted successfully");

      // Handle the payment request submission
      paymentRequest.value.on("paymentmethod", handlePaymentMethod);

      // Handle cancellation
      paymentRequest.value.on("cancel", () => {
        console.log("Payment cancelled by user");
        isProcessing.value = false;

        toast.add({
          title: "Payment Cancelled",
          description: "You cancelled the payment",
          icon: "i-lucide-x-circle",
          color: "neutral",
        });
      });
    } else {
      console.log("Google Pay is not available");
    }
  } catch (error) {
    isCheckingAvailability.value = false;
    errorMessage.value = `Error initializing Google Pay: ${error.message}`;
    console.error("Google Pay initialization error:", error);

    toast.add({
      title: "Initialization Error",
      description: error.message,
      icon: "i-lucide-alert-triangle",
      color: "error",
    });
  }
});
</script>

<style scoped>
.gpay-container {
  margin-top: 1rem;
}

#payment-request-button {
  min-height: 48px;
  width: 100%;
}

.checking,
.processing {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
  color: var(--color-text-muted);
  background: var(--color-background-elevated);
  border-radius: 0.5rem;
  border: 1px dashed var(--color-border-default);
}

.processing {
  border-color: var(--color-primary);
  background: rgba(var(--color-primary-rgb), 0.1);
}

.error {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #e25950;
  margin-top: 10px;
  padding: 0.75rem;
  background: rgba(226, 89, 80, 0.1);
  border-radius: 0.5rem;
  font-size: 0.875rem;
  border: 1px solid rgba(226, 89, 80, 0.3);
}

.success {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #16a34a;
  margin-top: 10px;
  padding: 0.75rem;
  background: rgba(22, 163, 74, 0.1);
  border-radius: 0.5rem;
  font-size: 0.875rem;
  border: 1px solid rgba(22, 163, 74, 0.3);
}

.warning {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #f39c12;
  margin-top: 10px;
  padding: 0.75rem;
  background: rgba(243, 156, 18, 0.1);
  border-radius: 0.5rem;
  font-size: 0.875rem;
  border: 1px solid rgba(243, 156, 18, 0.3);
}
</style>
