import { BasicPipeline, Vibrant } from "@vibrant/core";
import { DefaultGenerator } from "@vibrant/generator-default";
import { ImageBase, type ImageData, type ImageSource } from "@vibrant/image";
import { MMCQ } from "@vibrant/quantizer-mmcq";
import sharp from "sharp";

const pipeline = new BasicPipeline()
    .filter.register("default", (r, g, b, a) => a >= 125 && !(r > 250 && g > 250 && b > 250))
    .quantizer.register("mmcq", MMCQ)
    .generator.register("default", DefaultGenerator);

class SharpImage extends ImageBase {
    private _data?: ImageData;

    private _getData(): ImageData {
        if (!this._data) {
            throw new Error("Image not loaded");
        }
        return this._data;
    }

    async load(image: ImageSource): Promise<this> {
        if (typeof image !== "string" && !(image instanceof Buffer)) {
            throw new Error("SharpImage only supports file paths or Buffers");
        }
        const { data, info } = await sharp(image)
            .resize({ width: 256, height: 256, fit: "inside", withoutEnlargement: true })
            .ensureAlpha()
            .raw()
            .toBuffer({ resolveWithObject: true });
        this._data = {
            data,
            width: info.width,
            height: info.height,
        };
        return this;
    }

    clear(): void {}

    update(_imageData: ImageData): void {}

    getWidth(): number {
        return this._getData().width;
    }

    getHeight(): number {
        return this._getData().height;
    }

    resize(_targetWidth: number, _targetHeight: number, _ratio: number): void {
        // Album art is already small; keep full decoded pixel buffer
    }

    getPixelCount(): number {
        const { width, height } = this._getData();
        return width * height;
    }

    getImageData(): ImageData {
        return this._getData();
    }

    remove(): void {}
}

Vibrant.DefaultOpts.ImageClass = SharpImage;
Vibrant.DefaultOpts.quantizer = "mmcq";
Vibrant.DefaultOpts.generators = ["default"];
Vibrant.DefaultOpts.filters = ["default"];
Vibrant.use(pipeline);

export { Vibrant };
