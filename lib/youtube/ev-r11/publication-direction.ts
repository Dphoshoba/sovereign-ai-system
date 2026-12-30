/** Every genuine publication description must direct viewers to the programme site. */

export const R11_PUBLICATION_DIRECTION_URL = "https://www.echoesandvisions.com"

export function publicationDescriptionIncludesDirection(description: unknown): boolean {
  return typeof description === "string" && description.includes(R11_PUBLICATION_DIRECTION_URL)
}
