// Disabling for ES5 compatibility
/* eslint-disable unicorn/prefer-string-slice */

/** Indicates the common scale factors for high-DPI images. */
export type Scale = 1 | 2 | 3;

/** Options object passed into `srcx()`. */
export interface SrcxOptions {
	/**
	 * An array of image scales to use. Defaults to `[1, 2, 3]`. The lowest scale will be used as the
	 * `src` attribute, and the remainder will be used as the `srcSet` attribute, unless `forceScale`
	 * is set.
	 */
	scales?: Scale[];
	/**
	 * The minimum scale to use. If set, the `src` attribute will be set to the URL matching the
	 * given scale, and the `srcSet` attribute will be set to the remaining scales above the given
	 * scale.
	 */
	forceScale?: Scale;
}

const _scales: Scale[] = [1, 2, 3];

/**
 * Returns JSX properties for use on an `<img>` element. The `src` and `srcSet` attributes set as
 * appropriate for the given parameters.
 *
 * Paths ending in `.svg` will be returned as-is, without `srcSet`.
 *
 * @param src The URL of the image to be displayed. Will be passed through exactly as the `src`
 *            attribute, unless `forceScale` is set.
 * @param options Optional object to control the scales that are output.
 * @returns An object containing the attributes to be applied to an `<img>` element.
 */
export function srcx(
	src: string,
	options?: SrcxOptions
): { src: string; srcSet?: string } {
	const { scales = _scales, forceScale } = options ?? {};
	if (forceScale === 1 || scales.length === 0) {
		return { src };
	}

	let url: URL;
	let isRelative = false;
	const isEmpty = src === "";
	try {
		url = new URL(src);
	} catch {
		// Could be a relative URL. Try again with a base URL that should allow it.
		url = new URL(src, "file://");
		isRelative = true;
	}

	if (url.pathname.substr(-4) === ".svg") {
		return { src };
	}

	// https://www.google.com/logos/google.jpg
	// [proto ][  hostname  ][ dir ][name][ext]
	const lastSlash = url.pathname.lastIndexOf("/");
	const extIndex = url.pathname.lastIndexOf(".");
	const ext = extIndex === -1 ? "" : url.pathname.substr(extIndex);
	const dir = url.pathname.substr(0, lastSlash + 1);
	const name = url.pathname.substr(lastSlash + 1, extIndex === -1 ? undefined : extIndex - lastSlash - 1);

	const initialScale = forceScale === undefined ? 1 : forceScale;
	url.pathname = `${dir}${name}${initialScale <= 1 ? "" : `@${initialScale}x`}${ext}`;
	// eslint-disable-next-line no-implicit-coercion
	const basePos = (isRelative ? 7 : 0) + (+isEmpty);
	const baseSrc = isEmpty ? "" : url.href.substr(basePos);
	const srcSet: string[] = [];
	for (const scale of scales) {
		if (scale === initialScale || scale <= (forceScale || 0)) {
			continue;
		}
		url.pathname = `${dir}${name}@${scale}x${ext}`;
		srcSet.push(`${url.href.substr(basePos)} ${scale}x`);
	}

	return {
		src: baseSrc,
		// Ignoring this lint warning to save a few bytes.
		// eslint-disable-next-line unicorn/require-array-join-separator
		srcSet: srcSet.length > 0 ? srcSet.join() : undefined
	};
}
