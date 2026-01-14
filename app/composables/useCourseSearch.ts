import type { ApiResponse } from "~~/types/ApiResponse";
import type { Course } from "~~/types/course";

export const useCourseSearch = () => {
  const config = useRuntimeConfig();
  const apiBaseUrl = config.public.apiBaseUrl;
  const accessToken = useCookie("access-token");

  // State
  const courses = ref<Course[]>([]);
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const searchQuery = ref("");
  const selectedLevel = ref<"all" | "beginner" | "intermediate" | "advanced">("all");
  const selectedLanguage = ref("all");
  const sortBy = ref<"newest" | "oldest" | "alphabetical">("newest");

  // Fetch all courses or search
  const searchCourses = async (query?: string) => {
    isLoading.value = true;
    error.value = null;

    try {
      const response = await $fetch<ApiResponse<Course[]>>(
        `${apiBaseUrl}/courses`,
        {
          method: 'GET',
          query: query ? { search: query } : {},
          headers: {
            Accept: "application/json",
            ...(accessToken.value && { Authorization: `Bearer ${accessToken.value}` }),
          },
        }
      );

      if (response.status && response.data) {
        courses.value = response.data;
      } else {
        error.value = (response as any).message || "Failed to fetch courses";
      }
      return response;
    } catch (err: any) {
      error.value = err.message || "An unknown error occurred.";
      courses.value = [];
      return {
        status: false,
        message: err.message || "An unknown error occurred.",
        data: null,
      } as ApiResponse<Course[]>;
    } finally {
      isLoading.value = false;
    }
  };

  // Available languages for filter
  const availableLanguages = computed(() => {
    const langs = new Set(courses.value.map(c => c.language));
    return Array.from(langs).sort();
  });

  // Filtered courses
  const filteredCourses = computed(() => {
    let result = [...courses.value];

    // Search query
    if (searchQuery.value) {
      const query = searchQuery.value.toLowerCase();
      result = result.filter(c => 
        c.title.toLowerCase().includes(query) || 
        c.description.toLowerCase().includes(query)
      );
    }

    // Level filter
    if (selectedLevel.value !== "all") {
      result = result.filter(c => c.level === selectedLevel.value);
    }

    // Language filter
    if (selectedLanguage.value !== "all") {
      result = result.filter(c => c.language === selectedLanguage.value);
    }

    // Sort
    if (sortBy.value === "newest") {
      result.sort((a, b) => b.course_id - a.course_id);
    } else if (sortBy.value === "oldest") {
      result.sort((a, b) => a.course_id - b.course_id);
    } else if (sortBy.value === "alphabetical") {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }

    return result;
  });

  // Stats - Always return a valid object
  const stats = computed(() => {
    const courseList = courses.value || [];
    return {
      totalCourses: courseList.length,
      beginnerCourses: courseList.filter(c => c.level === "beginner").length,
      intermediateCourses: courseList.filter(c => c.level === "intermediate").length,
      advancedCourses: courseList.filter(c => c.level === "advanced").length,
    };
  });

  return {
    courses,
    isLoading,
    error,
    searchQuery,
    selectedLevel,
    selectedLanguage,
    sortBy,
    availableLanguages,
    filteredCourses,
    stats,
    searchCourses,
  };
};
