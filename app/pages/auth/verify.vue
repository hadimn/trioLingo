<script setup lang="ts">
import * as z from "zod";
import type { FormSubmitEvent } from "@nuxt/ui";

definePageMeta({
  title: "Verify Email - TrioLingo",
  meta: [
    {
      name: "description",
      content:
        "Verify your email address to complete your TrioLingo registration",
    },
  ],
  layout: "auth",
});

const toast = useToast();
const route = useRoute();

// Get email from query params (passed from signup page)
// Get email and userId from query params or localStorage
const email = ref((route.query.email as string) || "");
const userId = ref((route.query.userId as string) || "");
// get userId from cookies not from localstorage
const verificationUserIdCookie = useCookie("verification_user_id", {
  sameSite: "none",
  secure: true,
});
if (!userId.value && verificationUserIdCookie.value) {
  userId.value = verificationUserIdCookie.value;
}

// OTP state
const otp = ref<number[]>([]);
const isVerifying = ref(false);
const canResend = ref(true);
const resendTimer = ref(0);

// Schema for validation
const schema = z.object({
  otp: z.array(z.number()).length(6, "Please enter all 6 digits"),
});

type Schema = z.output<typeof schema>;

// Start countdown timer
function startResendTimer() {
  canResend.value = false;
  resendTimer.value = 60;

  const interval = setInterval(() => {
    resendTimer.value--;
    if (resendTimer.value <= 0) {
      clearInterval(interval);
      canResend.value = true;
    }
  }, 1000);
}

// Handle OTP completion
function onOtpComplete(value: number[]) {
  console.log("OTP completed:", value.join(""));
  // Auto-submit when all 6 digits are entered
  if (value.length === 6 && value.every((digit) => String(digit) !== "")) {
    verifyOtp(value);
  }
}

async function verifyOtp(otpValue: number[]) {
  if (isVerifying.value) return; // prevent double submit
  isVerifying.value = true;
  try {
    const config = useRuntimeConfig();
    const otpCode = otpValue.join("");

    // Call verification endpoint
    const response = await $fetch(
      `${config.public.apiBaseUrl}/email/verify/${userId.value}/${otpCode}`,
      { method: "GET" },
    );

    // Clear stored user ID from cookie
    verificationUserIdCookie.value = null;

    // Show success message
    toast.add({
      title: "Email Verified!",
      description: "Your email has been verified. You can now log in.",
      color: "success",
    });

    // Navigate back to login
    navigateTo("/auth/login");
  } catch (error: any) {
    toast.add({
      title: "Invalid OTP",
      description: error?.data?.message ?? "Verification failed",
      color: "error",
    });
  } finally {
    isVerifying.value = false;
  }
}

// Resend OTP
async function resendOtp() {
  if (!canResend.value || !userId.value) return;

  try {
    const config = useRuntimeConfig();

    // Call backend to resend OTP
    await $fetch(`${config.public.apiBaseUrl}/resend-otp`, {
      method: "POST",
      body: { user_id: userId.value },
    });

    toast.add({
      title: "Code Sent!",
      description: "A new verification code has been sent to your email",
      color: "success",
    });

    // Clear current OTP
    otp.value = [];

    // Start timer
    startResendTimer();
  } catch (error: any) {
    toast.add({
      title: "Failed to Send",
      description: error?.data?.message || "Could not resend verification code",
      color: "error",
    });
  }
}

// Change email
function changeEmail() {
  navigateTo("/auth/signup");
}

// Start timer on mount
onMounted(() => {
  startResendTimer();
});

onUnmounted(() => {
  // Clear stored user ID from cookie on unmount
  verificationUserIdCookie.value = null;
});
</script>

<template>
  <div
    class="min-h-screen bg-linear-to-br from-blue-50 to-green-50 dark:from-gray-900 dark:to-gray-800"
  >
    <!-- Desktop Layout -->
    <div class="hidden lg:grid lg:grid-cols-2 min-h-screen">
      <!-- Left Column - Verification Form -->
      <div class="flex items-center justify-center p-12">
        <div class="w-full max-w-md">
          <UPageCard class="shadow-2xl">
            <div class="space-y-6">
              <!-- Icon -->
              <div class="flex justify-center">
                <div
                  class="size-16 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center"
                >
                  <UIcon
                    name="i-lucide-mail"
                    class="size-8 text-blue-600 dark:text-blue-400"
                  />
                </div>
              </div>

              <!-- Title -->
              <div class="text-center space-y-2">
                <h1 class="text-2xl font-bold text-highlighted">
                  Verify Your Email
                </h1>
                <p class="text-sm text-muted">We sent a verification code to</p>
                <p class="text-sm font-semibold text-highlighted">
                  {{ email }}
                </p>
              </div>

              <!-- OTP Input -->
              <div class="space-y-4">
                <div class="flex justify-center">
                  <UPinInput
                    v-model="otp"
                    :length="6"
                    type="number"
                    otp
                    size="xl"
                    placeholder="0"
                    :disabled="isVerifying"
                    @complete="onOtpComplete"
                  />
                </div>

                <!-- Verify Button -->
                <UButton
                  :loading="isVerifying"
                  :disabled="otp.length !== 6 || otp.some((d) => !d)"
                  color="primary"
                  size="xl"
                  block
                  @click="verifyOtp(otp)"
                >
                  {{ isVerifying ? "VERIFYING..." : "VERIFY EMAIL" }}
                </UButton>
              </div>

              <!-- Resend Code -->
              <div class="text-center space-y-3">
                <p class="text-sm text-muted">Didn't receive the code?</p>
                <UButton
                  v-if="canResend"
                  variant="ghost"
                  color="primary"
                  size="sm"
                  @click="resendOtp"
                >
                  Resend Code
                </UButton>
                <p v-else class="text-sm text-muted">
                  Resend code in {{ resendTimer }}s
                </p>
              </div>

              <!-- Change Email -->
              <div class="pt-4 border-t border-accented">
                <UButton
                  variant="ghost"
                  color="neutral"
                  size="sm"
                  block
                  @click="changeEmail"
                >
                  <UIcon name="i-lucide-arrow-left" class="size-4" />
                  Change Email Address
                </UButton>
              </div>
            </div>
          </UPageCard>
        </div>
      </div>

      <!-- Right Column - Branding -->
      <div
        class="flex flex-col justify-center items-center p-12 bg-linear-to-br from-green-500 to-blue-600"
      >
        <div class="max-w-lg text-white">
          <NuxtLink to="/" class="inline-flex items-center gap-3 mb-8">
            <UIcon name="i-lucide-languages" class="h-16 w-16" />
            <span class="font-bold text-5xl">TrioLingo</span>
          </NuxtLink>

          <h1 class="text-4xl font-bold mb-6">Almost there!</h1>

          <p class="text-xl text-blue-50 mb-8">
            Just one more step to unlock your language learning journey. Verify
            your email to get started!
          </p>

          <div class="space-y-4">
            <div class="flex items-center gap-3">
              <UIcon name="i-lucide-shield-check" class="h-6 w-6" />
              <span class="text-lg">Secure verification</span>
            </div>
            <div class="flex items-center gap-3">
              <UIcon name="i-lucide-clock" class="h-6 w-6" />
              <span class="text-lg">Code expires in 10 minutes</span>
            </div>
            <div class="flex items-center gap-3">
              <UIcon name="i-lucide-sparkles" class="h-6 w-6" />
              <span class="text-lg">Instant access after verification</span>
            </div>
            <div class="flex items-center gap-3">
              <UIcon name="i-lucide-heart" class="h-6 w-6" />
              <span class="text-lg">Join our global community</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Mobile Layout -->
    <div class="lg:hidden flex items-center justify-center min-h-screen p-4">
      <div class="w-full max-w-md">
        <div class="text-center mb-8">
          <NuxtLink to="/" class="inline-flex items-center gap-2 mb-4">
            <UIcon name="i-lucide-languages" class="h-12 w-12 text-blue-500" />
            <span class="font-bold text-3xl text-blue-600 dark:text-blue-400">
              TrioLingo
            </span>
          </NuxtLink>
        </div>

        <UPageCard class="shadow-xl">
          <div class="space-y-6">
            <!-- Icon -->
            <div class="flex justify-center">
              <div
                class="size-16 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center"
              >
                <UIcon
                  name="i-lucide-mail"
                  class="size-8 text-blue-600 dark:text-blue-400"
                />
              </div>
            </div>

            <!-- Title -->
            <div class="text-center space-y-2">
              <h1 class="text-2xl font-bold text-highlighted">
                Verify Your Email
              </h1>
              <p class="text-sm text-muted">We sent a verification code to</p>
              <p class="text-sm font-semibold text-highlighted">
                {{ email }}
              </p>
            </div>

            <!-- OTP Input -->
            <div class="space-y-4">
              <div class="flex justify-center">
                <UPinInput
                  v-model="otp"
                  :length="6"
                  type="number"
                  otp
                  size="lg"
                  placeholder="0"
                  :disabled="isVerifying"
                  @complete="onOtpComplete"
                />
              </div>

              <!-- Verify Button -->
              <UButton
                :loading="isVerifying"
                :disabled="otp.length !== 6 || otp.some((d) => !d)"
                color="primary"
                size="lg"
                block
                @click="verifyOtp(otp)"
              >
                {{ isVerifying ? "VERIFYING..." : "VERIFY EMAIL" }}
              </UButton>
            </div>

            <!-- Resend Code -->
            <div class="text-center space-y-3">
              <p class="text-sm text-muted">Didn't receive the code?</p>
              <UButton
                v-if="canResend"
                variant="ghost"
                color="primary"
                size="sm"
                @click="resendOtp"
              >
                Resend Code
              </UButton>
              <p v-else class="text-sm text-muted">
                Resend code in {{ resendTimer }}s
              </p>
            </div>

            <!-- Change Email -->
            <div class="pt-4 border-t border-accented">
              <UButton
                variant="ghost"
                color="neutral"
                size="sm"
                block
                @click="changeEmail"
              >
                <UIcon name="i-lucide-arrow-left" class="size-4" />
                Change Email Address
              </UButton>
            </div>
          </div>
        </UPageCard>
      </div>
    </div>
  </div>
</template>
