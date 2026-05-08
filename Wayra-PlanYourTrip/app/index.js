import { Redirect } from 'expo-router';

// Immediately redirects to the home tab when the app starts.
export default function Index() {

  return <Redirect href="/home" />;
}