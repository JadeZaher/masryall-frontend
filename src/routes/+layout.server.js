/** 
 * This load function runs on the server during SSR to provide necessary data for the layout.
 * It can be used to fetch or prepare any data needed by the layout component to avoid SSR errors.
 */
export async function load() {
  // For now, return empty props. You can extend this to fetch server-side data as needed.
  return {};
}
