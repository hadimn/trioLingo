export const UseSuggestedPaths = () => {
  const config = useRuntimeConfig();
  const apiBaseUrl = config.public.apiBaseUrl;
  const accessToken = useCookie("access-token");

  const getSuggestedPaths = () => {}
}
