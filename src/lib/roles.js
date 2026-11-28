// Role tabs and landing routes. Farm lands on Home, Clinic lands on Reports (the inbox). Signed out goes to sign-in.
export const TABS = {
  farm: [['home', 'home'], ['cages', 'cages'], ['reports', 'report'], ['care', 'care']],
  clinic: [['clients', 'clients'], ['inventory', 'inventory'], ['reports', 'report'], ['profile', 'profile'], ['chat', 'chat']],
}
export const landing = (role) => (role === 'farm' ? '/farm/home' : role === 'clinic' ? '/clinic/reports' : '/signin')
