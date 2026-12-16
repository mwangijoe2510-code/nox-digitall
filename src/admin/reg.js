// Live content objects (they update in place when edited), re-exported for the dashboard.
import { registry } from '../lib/content.js'
export const products = registry.products || []
export const services = registry.services || []
export const projects = registry.projects || []
export const posts = registry.posts || []
