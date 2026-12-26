<?php
/**
 * OptiScale Digital V4.0 — Server-Side Blog HTML Sanitizer
 *
 * Uses DOMDocument allowlist sanitization to eliminate script tags, event handlers,
 * unsafe schemes (javascript:, vbscript:, data:), and dangerous embedded elements.
 */

function optiscale_sanitize_url(string $url, bool $allowMailTel = true): string
{
    $trimmed = trim(html_entity_decode($url, ENT_QUOTES | ENT_HTML5, 'UTF-8'));
    if ($trimmed === '') {
        return '';
    }
    // Strip control chars and whitespace used for scheme obfuscation
    $normalized = preg_replace('/[\x00-\x20\x7f]+/', '', $trimmed) ?? '';

    if (str_starts_with($trimmed, '/') && !str_starts_with($trimmed, '//')) {
        return strpos($trimmed, '..') === false ? $trimmed : '';
    }
    if (str_starts_with($trimmed, '#')) {
        return $trimmed;
    }

    $parts = parse_url($normalized);
    if (!is_array($parts) || empty($parts['scheme'])) {
        return '';
    }
    $scheme = strtolower((string)$parts['scheme']);
    $allowed = $allowMailTel ? ['http', 'https', 'mailto', 'tel'] : ['http', 'https'];
    return in_array($scheme, $allowed, true) ? $trimmed : '';
}

function optiscale_sanitize_blog_html(string $html): string
{
    $html = str_replace("\0", '', $html);
    if (trim($html) === '') {
        return '';
    }

    // Safe fallback if ext-dom is unavailable on host
    if (!class_exists('DOMDocument')) {
        return nl2br(htmlspecialchars($html, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'));
    }

    $allowedTags = [
        'p', 'br', 'hr', 'h2', 'h3', 'h4', 'strong', 'b', 'em', 'i', 'u',
        'ul', 'ol', 'li', 'blockquote', 'code', 'pre', 'a', 'img',
        'table', 'thead', 'tbody', 'tr', 'th', 'td', 'figure', 'figcaption', 'span',
    ];

    $allowedAttrs = [
        'a'   => ['href', 'title', 'target', 'rel'],
        'img' => ['src', 'alt', 'title', 'width', 'height'],
        'th'  => ['colspan', 'rowspan'],
        'td'  => ['colspan', 'rowspan'],
    ];

    $removeWithContents = [
        'script', 'style', 'iframe', 'object', 'embed', 'svg', 'math',
        'form', 'input', 'button', 'textarea', 'select', 'meta', 'link', 'base', 'noscript',
    ];

    $prevErrors = libxml_use_internal_errors(true);
    $doc = new DOMDocument('1.0', 'UTF-8');
    $wrapped = '<!DOCTYPE html><html><head><meta http-equiv="Content-Type" content="text/html; charset=utf-8"/></head><body><div id="__os_root">' . $html . '</div></body></html>';
    $doc->loadHTML($wrapped, LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD);
    libxml_clear_errors();
    libxml_use_internal_errors($prevErrors);

    $root = $doc->getElementById('__os_root');
    if (!$root) {
        return htmlspecialchars($html, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }

    $sanitizeNode = null;
    $sanitizeNode = function (DOMNode $node) use (&$sanitizeNode, $allowedTags, $allowedAttrs, $removeWithContents): void {
        $children = [];
        foreach ($node->childNodes as $child) {
            $children[] = $child;
        }

        foreach ($children as $child) {
            if ($child->nodeType === XML_COMMENT_NODE) {
                $node->removeChild($child);
                continue;
            }

            if ($child->nodeType === XML_ELEMENT_NODE && $child instanceof DOMElement) {
                $tag = strtolower($child->tagName);

                if (in_array($tag, $removeWithContents, true)) {
                    $node->removeChild($child);
                    continue;
                }

                // Recurse first
                $sanitizeNode($child);

                if (!in_array($tag, $allowedTags, true)) {
                    // Unwrap disallowed container tags while preserving safe text children
                    while ($child->firstChild) {
                        $node->insertBefore($child->firstChild, $child);
                    }
                    $node->removeChild($child);
                    continue;
                }

                // Strip all non-allowlisted attributes
                $tagAllowed = $allowedAttrs[$tag] ?? [];
                $attrNames = [];
                foreach ($child->attributes as $attr) {
                    $attrNames[] = $attr->name;
                }
                foreach ($attrNames as $attrName) {
                    $lower = strtolower($attrName);
                    if (str_starts_with($lower, 'on') || !in_array($lower, $tagAllowed, true)) {
                        $child->removeAttribute($attrName);
                    }
                }

                if ($tag === 'a') {
                    if ($child->hasAttribute('href')) {
                        $safeHref = optiscale_sanitize_url($child->getAttribute('href'), true);
                        if ($safeHref === '') {
                            $child->removeAttribute('href');
                        } else {
                            $child->setAttribute('href', $safeHref);
                        }
                    }
                    if ($child->getAttribute('target') === '_blank') {
                        $child->setAttribute('rel', 'noopener noreferrer');
                    } else {
                        $child->removeAttribute('target');
                    }
                }

                if ($tag === 'img') {
                    $safeSrc = optiscale_sanitize_url($child->getAttribute('src'), false);
                    if ($safeSrc === '') {
                        $node->removeChild($child);
                    } else {
                        $child->setAttribute('src', $safeSrc);
                    }
                }
            }
        }
    };

    $sanitizeNode($root);

    $out = '';
    foreach ($root->childNodes as $child) {
        $out .= $doc->saveHTML($child);
    }
    return trim($out);
}
