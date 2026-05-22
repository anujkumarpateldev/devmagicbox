import { useState, useMemo } from 'react'

export interface HttpCode {
  code:  number
  name:  string
  desc:  string
  group: '1xx' | '2xx' | '3xx' | '4xx' | '5xx'
}

export const HTTP_CODES: HttpCode[] = [
  // 1xx
  { code: 100, name: 'Continue',                        group: '1xx', desc: 'Server received request headers; client should proceed to send body.' },
  { code: 101, name: 'Switching Protocols',             group: '1xx', desc: 'Server is switching protocols as requested by the client (e.g. WebSocket).' },
  { code: 102, name: 'Processing',                      group: '1xx', desc: 'Server has received and is processing the request, but no response is yet available.' },
  { code: 103, name: 'Early Hints',                     group: '1xx', desc: 'Used to return some response headers before final HTTP message.' },
  // 2xx
  { code: 200, name: 'OK',                              group: '2xx', desc: 'Standard response for successful requests.' },
  { code: 201, name: 'Created',                         group: '2xx', desc: 'Request fulfilled; new resource created. Common after POST.' },
  { code: 202, name: 'Accepted',                        group: '2xx', desc: 'Request accepted for processing, but processing not yet complete.' },
  { code: 203, name: 'Non-Authoritative Information',   group: '2xx', desc: 'Response from a transforming proxy that modified the origin\'s 200 OK response.' },
  { code: 204, name: 'No Content',                      group: '2xx', desc: 'Request fulfilled; no content to return. Common after DELETE.' },
  { code: 205, name: 'Reset Content',                   group: '2xx', desc: 'Server fulfilled request; client should reset document view.' },
  { code: 206, name: 'Partial Content',                 group: '2xx', desc: 'Delivering only part of the resource (byte serving / range request).' },
  { code: 207, name: 'Multi-Status',                    group: '2xx', desc: 'Multiple status codes for a single request (WebDAV).' },
  { code: 208, name: 'Already Reported',                group: '2xx', desc: 'Members of a DAV binding already enumerated (WebDAV).' },
  { code: 226, name: 'IM Used',                         group: '2xx', desc: 'Server fulfilled GET request; response is result of instance-manipulations.' },
  // 3xx
  { code: 300, name: 'Multiple Choices',                group: '3xx', desc: 'Multiple options for the resource; client must choose one.' },
  { code: 301, name: 'Moved Permanently',               group: '3xx', desc: 'Resource permanently moved to a new URL. Update your links.' },
  { code: 302, name: 'Found',                           group: '3xx', desc: 'Resource temporarily under a different URL. Use GET for redirect.' },
  { code: 303, name: 'See Other',                       group: '3xx', desc: 'Response to request can be found at another URI using GET.' },
  { code: 304, name: 'Not Modified',                    group: '3xx', desc: 'Resource has not changed; use cached version.' },
  { code: 307, name: 'Temporary Redirect',              group: '3xx', desc: 'Like 302 but method and body must not change.' },
  { code: 308, name: 'Permanent Redirect',              group: '3xx', desc: 'Like 301 but method and body must not change.' },
  // 4xx
  { code: 400, name: 'Bad Request',                     group: '4xx', desc: 'Server cannot process due to malformed syntax or invalid request.' },
  { code: 401, name: 'Unauthorized',                    group: '4xx', desc: 'Authentication required. The client must authenticate itself.' },
  { code: 402, name: 'Payment Required',                group: '4xx', desc: 'Reserved for future use; sometimes used for paywalled content.' },
  { code: 403, name: 'Forbidden',                       group: '4xx', desc: 'Server understood request but refuses to authorize it.' },
  { code: 404, name: 'Not Found',                       group: '4xx', desc: 'Server cannot find the requested resource.' },
  { code: 405, name: 'Method Not Allowed',              group: '4xx', desc: 'HTTP method not supported for this resource.' },
  { code: 406, name: 'Not Acceptable',                  group: '4xx', desc: 'No content matching the Accept headers is available.' },
  { code: 407, name: 'Proxy Authentication Required',   group: '4xx', desc: 'Client must first authenticate itself with the proxy.' },
  { code: 408, name: 'Request Timeout',                 group: '4xx', desc: 'Server timed out waiting for the request.' },
  { code: 409, name: 'Conflict',                        group: '4xx', desc: 'Request conflicts with the current state of the resource.' },
  { code: 410, name: 'Gone',                            group: '4xx', desc: 'Resource permanently removed; no forwarding address.' },
  { code: 411, name: 'Length Required',                 group: '4xx', desc: 'Content-Length header field is required.' },
  { code: 412, name: 'Precondition Failed',             group: '4xx', desc: 'Client precondition in headers evaluated to false.' },
  { code: 413, name: 'Content Too Large',               group: '4xx', desc: 'Request body exceeds limits defined by server.' },
  { code: 414, name: 'URI Too Long',                    group: '4xx', desc: 'URI is longer than the server can interpret.' },
  { code: 415, name: 'Unsupported Media Type',          group: '4xx', desc: 'Request media type is not supported by the server.' },
  { code: 416, name: 'Range Not Satisfiable',           group: '4xx', desc: 'Requested range cannot be satisfied (byte range).' },
  { code: 417, name: 'Expectation Failed',              group: '4xx', desc: 'Expect header field requirement cannot be met.' },
  { code: 418, name: "I'm a Teapot",                    group: '4xx', desc: 'The server refuses to brew coffee because it is a teapot. (RFC 2324)' },
  { code: 421, name: 'Misdirected Request',             group: '4xx', desc: 'Request was directed at a server unable to produce a response.' },
  { code: 422, name: 'Unprocessable Content',           group: '4xx', desc: 'Well-formed request but semantic errors prevented processing.' },
  { code: 423, name: 'Locked',                          group: '4xx', desc: 'Resource being accessed is locked (WebDAV).' },
  { code: 424, name: 'Failed Dependency',               group: '4xx', desc: 'Request failed because a previous request failed (WebDAV).' },
  { code: 425, name: 'Too Early',                       group: '4xx', desc: 'Server unwilling to risk processing a replayed request.' },
  { code: 426, name: 'Upgrade Required',                group: '4xx', desc: 'Client should switch to a different protocol (e.g. TLS).' },
  { code: 428, name: 'Precondition Required',           group: '4xx', desc: 'Origin server requires the request to be conditional.' },
  { code: 429, name: 'Too Many Requests',               group: '4xx', desc: 'User has sent too many requests in a given time (rate limiting).' },
  { code: 431, name: 'Request Header Fields Too Large', group: '4xx', desc: 'Server unwilling to process because header fields are too large.' },
  { code: 451, name: 'Unavailable For Legal Reasons',   group: '4xx', desc: 'Resource unavailable due to legal reasons (e.g. DMCA takedown).' },
  // 5xx
  { code: 500, name: 'Internal Server Error',           group: '5xx', desc: 'Generic server-side error message when no more specific message is suitable.' },
  { code: 501, name: 'Not Implemented',                 group: '5xx', desc: 'Server does not support the request method.' },
  { code: 502, name: 'Bad Gateway',                     group: '5xx', desc: 'Invalid response received from an upstream server.' },
  { code: 503, name: 'Service Unavailable',             group: '5xx', desc: 'Server cannot handle the request — overloaded or down for maintenance.' },
  { code: 504, name: 'Gateway Timeout',                 group: '5xx', desc: 'Upstream server failed to send a response in time.' },
  { code: 505, name: 'HTTP Version Not Supported',      group: '5xx', desc: 'Server does not support the HTTP version used in the request.' },
  { code: 506, name: 'Variant Also Negotiates',         group: '5xx', desc: 'Content negotiation results in a circular reference.' },
  { code: 507, name: 'Insufficient Storage',            group: '5xx', desc: 'Server unable to store the representation (WebDAV).' },
  { code: 508, name: 'Loop Detected',                   group: '5xx', desc: 'Infinite loop detected while processing request (WebDAV).' },
  { code: 510, name: 'Not Extended',                    group: '5xx', desc: 'Further extensions required to fulfill the request.' },
  { code: 511, name: 'Network Authentication Required', group: '5xx', desc: 'Client needs to authenticate to gain network access (captive portal).' },
]

export const GROUP_META = {
  '1xx': { label: 'Informational', color: '#60a5fa', bg: 'rgba(96,165,250,0.15)',  border: 'rgba(96,165,250,0.3)'  },
  '2xx': { label: 'Success',       color: '#4ade80', bg: 'rgba(74,222,128,0.15)',  border: 'rgba(74,222,128,0.3)'  },
  '3xx': { label: 'Redirection',   color: '#fbbf24', bg: 'rgba(251,191,36,0.15)',  border: 'rgba(251,191,36,0.3)'  },
  '4xx': { label: 'Client Error',  color: '#f87171', bg: 'rgba(248,113,113,0.15)', border: 'rgba(248,113,113,0.3)' },
  '5xx': { label: 'Server Error',  color: '#c084fc', bg: 'rgba(192,132,252,0.15)', border: 'rgba(192,132,252,0.3)' },
} as const

export function useHttpStatus() {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return HTTP_CODES
    return HTTP_CODES.filter(c =>
      c.code.toString().includes(q) ||
      c.name.toLowerCase().includes(q) ||
      c.desc.toLowerCase().includes(q) ||
      c.group.includes(q)
    )
  }, [query])

  const grouped = useMemo(() => {
    const groups = new Map<string, HttpCode[]>()
    for (const code of filtered) {
      if (!groups.has(code.group)) groups.set(code.group, [])
      groups.get(code.group)!.push(code)
    }
    return groups
  }, [filtered])

  return { query, setQuery, filtered, grouped }
}
