import {withPayload} from '@payloadcms/next/withPayload'
export default withPayload({experimental:{cpus:2},poweredByHeader:false,async headers(){return [{source:'/:path*',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'},{key:'Cache-Control',value:'private, no-store'}]}]}})
