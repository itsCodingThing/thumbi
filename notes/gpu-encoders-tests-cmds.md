# ffmpeg tests

## Nvidia

```sh ffmpeg -f lavfi -i color=size=16x16 -frames:v 1 -c:v h264_nvenc -f null -
```

## Amd

```sh ffmpeg -f lavfi -i color=size=16x16 -frames:v 1 -c:v h264_amf -f null -
```

## Intel

```sh ffmpeg -f lavfi -i color=size=16x16 -frames:v 1 -c:v h264_qsv -f null -
```

## Vaapi

```sh
ffmpeg \
-init_hw_device vaapi=va:/dev/dri/renderD128 \
-filter_hw_device va \
-f lavfi -i color=size=128x128:rate=1 \
-vframes 1 \
-vf format=nv12,hwupload \
-c:v h264_vaapi \
-f null -
```
