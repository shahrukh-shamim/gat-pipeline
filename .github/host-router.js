// CloudFront Function - associate with the distribution's default cache
// behavior on the "viewer request" event.
//
// One S3 origin serves everything. This function inspects the Host header
// and rewrites the request URI to point at the correct S3 key prefix:
//   gat-357.motabarlabs.com/foo  -> /gat-357/foo
//   aws.motabarlabs.com/foo      -> /aws/foo
//
// Without this, CloudFront has no way to tell PR previews apart from each
// other or from production, since they all hit the same distribution.

function handler(event) {
    // the request that came in from the viewer
    var request = event.request;

    // the host header is always present, but the value is an array of strings
    // example: "host": { "value": "gat-357.motabarlabs.com" }
    var host = request.headers.host.value;

    // the request URI is the path and query string, e.g. "/foo/bar?baz=quux"
    var uri = request.uri;

    // The subdomain is the first part of the host, e.g. "gat-357" or "aws"
    // since a url, then it must be something like "gat-357.motabarlabs.com" or "aws.motabarlabs.com" or even motabarlabs.com. We only care about the first part, so we split on the dot and take the first element. We also convert it to lowercase to avoid case sensitivity issues.
    var subdomain = host.split('.')[0].toLowerCase();

    var prefix;
    if (/^gat-\d+$/.test(subdomain)) { // Matches gat- followed by one or more digits
        prefix = '/' + subdomain; // Use the subdomain as the prefix, e.g. /gat-357
    } else if (subdomain === 'aws') {
        prefix = '/aws';
    } else {
        // Unknown subdomain - fall back to production rather than 403/404
        prefix = '/aws';
    }

    // Ensure directory-style requests resolve to index.html
    if (uri.endsWith('/')) {
        uri += 'index.html'; // e.g. /foo/ -> /foo/index.html
    } else if (!uri.includes('.')) {
        uri += '/index.html'; // e.g. /foo -> /foo/index.html
    }

    request.uri = prefix + uri; // Rewrite the request URI to include the prefix, e.g. /gat-357/foo -> /gat-357/foo/index.html
    return request;
}
