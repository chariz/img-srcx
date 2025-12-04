import { describe, expect, it } from "vitest";
import { srcx } from ".";

describe("path handling", () => {
	it("handles absolute url", () => {
		expect(srcx("http://www.google.com/google.jpg"))
			.toEqual({
				src: "http://www.google.com/google.jpg",
				srcSet: "http://www.google.com/google@2x.jpg 2x,http://www.google.com/google@3x.jpg 3x"
			});
	});

	it("handles png", () => {
		expect(srcx("/foo/bar.png"))
			.toEqual({
				src: "/foo/bar.png",
				srcSet: "/foo/bar@2x.png 2x,/foo/bar@3x.png 3x"
			});
	});

	it("handles svg", () => {
		expect(srcx("/foo/bar.svg"))
			.toEqual({
				src: "/foo/bar.svg"
			});
	});

	it("handles no extension", () => {
		expect(srcx("/foo/bar"))
			.toEqual({
				src: "/foo/bar",
				srcSet: "/foo/bar@2x 2x,/foo/bar@3x 3x"
			});
	});

	it("handles no filename", () => {
		expect(srcx("/"))
			.toEqual({
				src: "/",
				srcSet: "/@2x 2x,/@3x 3x"
			});
	});

	it("handles no path", () => {
		expect(srcx(""))
			.toEqual({
				src: "",
				srcSet: "@2x 2x,@3x 3x"
			});
	});

	it("handles bare domain", () => {
		expect(srcx("http://www.google.com"))
			.toEqual({
				src: "http://www.google.com/",
				srcSet: "http://www.google.com/@2x 2x,http://www.google.com/@3x 3x"
			});
	});
});

describe("scales", () => {
	it("handles png with custom scales", () => {
		expect(srcx("/foo/bar.png", { scales: [2] }))
			.toEqual({
				src: "/foo/bar.png",
				srcSet: "/foo/bar@2x.png 2x"
			});
	});

	it("handles png with no scales", () => {
		expect(srcx("/foo/bar.png", { scales: [] }))
			.toEqual({
				src: "/foo/bar.png"
			});
	});

	it("handles svg with custom scales", () => {
		expect(srcx("/foo/bar.svg", { scales: [2] }))
			.toEqual({
				src: "/foo/bar.svg"
			});
	});

	it("handles png with forced 2x scale", () => {
		expect(srcx("/foo/bar.png", { forceScale: 2 }))
			.toEqual({
				src: "/foo/bar@2x.png",
				srcSet: "/foo/bar@3x.png 3x"
			});
	});

	it("handles png with forced 3x scale", () => {
		expect(srcx("/foo/bar.png", { forceScale: 3 }))
			.toEqual({
				src: "/foo/bar@3x.png"
			});
	});

	it("handles svg with forced scale", () => {
		expect(srcx("/foo/bar.svg", { forceScale: 2 }))
			.toEqual({
				src: "/foo/bar.svg"
			});
	});
});
