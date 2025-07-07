import {blogPost} from './blogPost'
import {author} from './author'
import {category} from './category'
import {page} from './page'
import {settings} from './settings'
import {product} from './product'
import {collection} from './collection'

export const schemaTypes = [
  // Blog & Content
  blogPost,
  author,
  category,
  page,
  settings,
  // E-commerce (optional)
  product,
  collection,
]
