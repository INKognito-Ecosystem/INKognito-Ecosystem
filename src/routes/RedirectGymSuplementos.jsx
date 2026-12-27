import { redirect } from 'react-router'

export async function loader() {
  return redirect('/suplementos')
}

export default function RedirectGymSuplementos() {
  return null
}
