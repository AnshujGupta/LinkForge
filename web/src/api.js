export async function request(path, options) {
  let response
  let result
  try {
    response = await fetch(path, options)
    result = await response.json()
  } catch {
    throw new Error('Could not reach the link service. Please try again.')
  }
  if (!response.ok) {
    throw new Error(result.error || 'Request failed. Please try again.')
  }
  return result.data
}
