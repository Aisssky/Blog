---
pubDate: 2026-12-24
title: tinyrenderer学习笔记
description: tinyrenderer 学习笔记：tgaimage.h 的 TGAHeader / TGAColor / TGAImage 结构，以及从向量插值推导到第一次直线绘制的实现尝试。
section: courses
category: graphics
tags: [图形学, tinyrenderer, 渲染, 学习笔记]
---

在正式开始学习/复习前，需要了解头文件`tgaimage.h`

```C++
#pragma once
#include <cstdint>
#include <fstream>
#include <vector>

#pragma pack(push,1)
struct TGAHeader {
    std::uint8_t  idlength = 0;
    std::uint8_t  colormaptype = 0;
    std::uint8_t  datatypecode = 0;
    std::uint16_t colormaporigin = 0;
    std::uint16_t colormaplength = 0;
    std::uint8_t  colormapdepth = 0;
    std::uint16_t x_origin = 0;
    std::uint16_t y_origin = 0;
    std::uint16_t width = 0;
    std::uint16_t height = 0;
    std::uint8_t  bitsperpixel = 0;
    std::uint8_t  imagedescriptor = 0;
};
#pragma pack(pop)

struct TGAColor {
    std::uint8_t bgra[4] = {0,0,0,0};
    std::uint8_t bytespp = 4;
    std::uint8_t& operator[](const int i) { return bgra[i]; }
    const std::uint8_t& operator[](const int i) const { return bgra[i]; }
};

struct TGAImage {
    enum Format { GRAYSCALE=1, RGB=3, RGBA=4 };
    
    TGAImage() = default;
    
    TGAImage(const int w, const int h, const int bpp, TGAColor c = {});
    
    bool  read_tga_file(const std::string filename);
    
    bool write_tga_file(const std::string filename, const bool vflip=true, const bool rle=true) const;
    
    void flip_horizontally();
    
    void flip_vertically();
    
    TGAColor get(const int x, const int y) const;
    
    void set(const int x, const int y, const TGAColor &c);
    
    int width()  const;
    int height() const;
    
private:
    bool   load_rle_data(std::ifstream &in);
    
    bool unload_rle_data(std::ofstream &out) const;
    
    int w = 0, h = 0;
    std::uint8_t bpp = 0;
    std::vector<std::uint8_t> data = {};
};

```

## Bresenham 的线条绘制算法

```C++
#include "tgaimage.h"

//tgaimage.h的结构体TGAcolor
//constexpr编译期常量
constexpr TGAColor white   = {255, 255, 255, 255}; // attention, BGRA order
constexpr TGAColor green   = {  0, 255,   0, 255};
constexpr TGAColor red     = {  0,   0, 255, 255};
constexpr TGAColor blue    = {255, 128,  64, 255};
constexpr TGAColor yellow  = {  0, 200, 255, 255};

int main(int argc, char** argv) {
    constexpr int width  = 64;
    constexpr int height = 64;
    
    //在栈上构造一个TGImage类型的对象framebuffer
    TGAImage framebuffer(width, height, TGAImage::RGB);

    int ax =  7, ay =  3;
    int bx = 12, by = 37;
    int cx = 62, cy = 53;

    framebuffer.set(ax, ay, white);
    framebuffer.set(bx, by, white);
    framebuffer.set(cx, cy, white);

    framebuffer.write_tga_file("framebuffer.tga");
    return 0;
}
```

这段代码生成一个名为 的 64×64 像素图像`framebuffer.tga`。

关于图片预览，其实vsc里面有大量好用的插件，挑一个能跑就行了。

![image.png](/images/uploads/tinyrenderer-notes/img-01.webp)

## 第一次尝试

这个公式本质上就是 “从 A 出发，朝 B 走 t 比例的位移” ，

![image.png](/images/uploads/tinyrenderer-notes/img-02.webp)

推导过程：

把"从 A 走到 B"写成向量运算

位移向量是 b - a。走其中 t 比例，就是 t·(b-a)。从 a 出发加上这段位移：`P(t) = a + t·(b - a)`

```C++
x(t) = aₓ + t·(bₓ - aₓ)
y(t) = aᵧ + t·(bᵧ - aᵧ)
```

代码为：

```C++
#include "tgaimage.h"
#include <cmath>

constexpr TGAColor white   = {255, 255, 255, 255}; // attention, BGRA order
constexpr TGAColor green   = {  0, 255,   0, 255};
constexpr TGAColor red     = {  0,   0, 255, 255};
constexpr TGAColor blue    = {255, 128,  64, 255};
constexpr TGAColor yellow  = {  0, 200, 255, 255};

//函数
void line(int ax, int ay, int bx, int by, TGAImage &framebuffer, TGAColor color) {
    for (float t=0.; t<1.; t+=.02) {
        int x = std::round( ax + (bx-ax)*t );
        int y = std::round( ay + (by-ay)*t );
        framebuffer.set(x, y, color);
    }
}

int main(int argc, char** argv) {
    constexpr int width  = 64;
    constexpr int height = 64;
    TGAImage framebuffer(width, height, TGAImage::RGB);

    int ax =  7, ay =  3;
    int bx = 12, by = 37;
    int cx = 62, cy = 53;

    //绘制线段
    line(ax, ay, bx, by, framebuffer, blue);
    line(cx, cy, bx, by, framebuffer, green);
    line(cx, cy, ax, ay, framebuffer, yellow);
    line(ax, ay, cx, cy, framebuffer, red);

    framebuffer.set(ax, ay, white);
    framebuffer.set(bx, by, white);
    framebuffer.set(cx, cy, white);

    framebuffer.write_tga_file("framebuffer.tga");
    return 0;
}
```

![image.png](/images/uploads/tinyrenderer-notes/img-03.webp)
