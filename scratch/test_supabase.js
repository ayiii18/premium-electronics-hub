const supabaseUrl = "https://lbrhdbponfhipblgpmdk.supabase.co"; // Strip /rest/v1/
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxicmhkYnBvbmZoaXBibGdwbWRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI4OTMxMDMsImV4cCI6MjA5ODQ2OTEwM30.0h1Wz5vFSVVUMLUlD76vvb7i0t-scbrapYCfc0bSOqo";

async function testConnection() {
  try {
    console.log("Testing Supabase URL:", supabaseUrl);
    const response = await fetch(`${supabaseUrl}/auth/v1/settings`, {
      headers: {
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${supabaseAnonKey}`
      }
    });
    console.log("Status Code:", response.status);
    const data = await response.text();
    console.log("Response Body:", data);
  } catch (error) {
    console.error("Fetch Error details:", error);
  }
}

testConnection();
