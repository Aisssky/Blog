---
pubDate: 2026-12-24
title: tinyrenderer学习笔记
description: tinyrenderer 学习笔记：光栅化的由来、软光栅与硬光栅的区别，以及 tgaimage.h、Bresenham 直线算法与四次 line() 迭代的实现过程。
section: programming
category: graphics
tags: [图形学, tinyrenderer, 渲染, 学习笔记]
---

在正式开始学习/复习前，需要了解tinyrenderer是一个经典的**软光栅**学习项目。

## 为什么会出现光栅化？

先想一个最简单的问题：

**计算机是怎么把一个三维世界变成屏幕上的一张图片的？**

假设我们有一个三维模型：

![image.png](/images/uploads/tinyrenderer-notes/img-01.webp)

这个模型由很多三角形组成，每个三角形由三个顶点构成。

但是，显示器并不认识：

- 三维坐标

- 三角形

- 顶点

- 法线

- 纹理坐标

- 光照方程

显示器最终只能显示一个个像素。

例如，分辨率为 1920×1080 的显示器，本质上需要得到 2,073,600 个像素的颜色。

这就产生了一个核心问题：

**如何将三维空间中的几何信息，转换成二维屏幕上的像素颜色？**

这个过程就是图形渲染中的核心工作之一。

而 Rasterization（光栅化）就是解决这个问题的一种方法。

![image.png](/images/uploads/tinyrenderer-notes/img-02.webp)

光栅化主要解决两件事：

1. 一个三角形应该覆盖屏幕上的哪些像素？

2. 这些像素最终应该呈现什么颜色？

注意，光栅化并不等于完整渲染。完整渲染还包括几何变换、裁剪、光照、纹理等其他步骤。

## 为什么又出现了软光栅和硬光栅？

理解这个问题，需要先认识计算机发展的一个背景。

早期计算机并没有今天这样强大的 GPU。

如果要生成一张三维图像，就需要由 CPU 执行大量计算。

例如，一个三角形需要：

1. 计算三个顶点的屏幕坐标。

2. 计算三角形覆盖区域。

3. 判断哪些像素在三角形内部。

4. 计算这些像素的深度。

5. 计算这些像素的颜色。

6. 将颜色写入图像缓冲区。

当场景中只有几个三角形时，CPU 完全能够完成这些工作。

但当场景中有几十万甚至几百万个三角形时，问题就出现了。

**光栅化需要大量重复、规则、并行的数学计算。**

CPU 虽然擅长复杂的通用计算，但传统 CPU 架构并不是专门为海量像素并行处理设计的。

于是，图形硬件开始承担越来越多的图形处理工作。

最终形成了我们今天熟悉的 GPU 图形渲染管线。

这里就产生了两种实现思路：

- **软光栅Software Rasterization**

光栅化算法由软件实现，通常由 **CPU** 执行。程序员自己编写三角形遍历、像素覆盖、深度测试、插值等逻辑。

- **硬光栅Hardware Rasterization**

光栅化工作由 **GPU** 中专门的硬件单元执行。程序员提交绘制指令、顶点和资源，由 GPU 图形管线完成光栅化。

这里有一个非常重要的认知：

**软光栅和硬光栅不是两种不同的光栅化数学原理，而是光栅化的两种实现方式。**

它们要解决的是同一个问题，只是执行主体不同。

### 软光栅具体指什么？

我们通过一个三角形来理解。

假设现在屏幕上有一个三角形：

我们需要把它转换成像素。

如果使用软光栅，程序员需要自己完成以下工作。

1. **第一步：顶点变换**

把模型空间中的三维顶点转换到屏幕坐标系。

2. **第二步：确定三角形覆盖区域**

计算三角形在屏幕上的包围盒

3. **第三步：判断像素是否在三角形内部**

遍历包围盒中的像素，使用边函数或者重心坐标判断

4. **第四步：计算像素颜色**

5. **第五步：写入帧缓冲**

这就是一个最基本的软件光栅化过程。

你会发现：

这里并没有什么神秘的东西。本质上就是用 CPU 程序，把三角形转换成像素。这也是TinyRenderer的核心思想。

### 硬光栅具体指什么？

硬光栅做的事情其实一样。区别在于，程序员不需要自己编写完整的三角形像素覆盖算法。

例如使用 OpenGL：

```C++
glBindVertexArray(VAO);

glDrawElements(
    GL_TRIANGLES,
    indexCount,
    GL_UNSIGNED_INT,
    nullptr
);
```

这条绘制指令提交给 GPU 后，GPU 会执行相应的图形管线工作。

简化后的流程如下：

1. **Vertex Shader**顶点变换

2. **Primitive Assembly / Clipping**图元组装与裁剪

3. **Rasterization**GPU 硬件确定覆盖的采样点

4. **Fragment Shader**计算片元颜色

5. **Depth / Stencil / Blending**深度、模板与混合测试

6. **Framebuffer**最终图像

需要注意，现代 GPU 管线还有大量细节，这里只是帮助理解的简化流程。

GPU 内部有专门的光栅化硬件负责三角形覆盖判断等工作。而程序员通常通过Shader控制顶点处理和片元处理，并通过API配置其他管线状态。

所以，硬光栅并不是说程序员什么都不用管，而是不用亲自实现底层光栅化硬件的工作机制。

## 为什么要研究软光栅？GPU 已经这么强了，为什么还要自己实现？

如果 GPU 已经有了成熟的光栅化硬件，为什么还需要软光栅？

我认为主要有四个原因。

1. **理解 GPU 的工作原理**

你在 OpenGL 中调用：

```C++
glDrawElements(...);
```

就能完成三角形绘制。

但你可能不知道 GPU 内部到底如何：

- 判断像素是否在三角形内部？

- 计算深度？

- 插值 UV？

- 进行深度测试？

- 处理共享边？

软光栅让你亲自实现这些过程。

2. **研究和验证图形学算法**

例如：

- 自己设计光栅化算法。

- 对比不同三角形遍历方法。

- 实现新的抗锯齿算法。

- 研究深度缓冲精度。

- 研究不同插值方式的效果。

3. **理解 CPU 和 GPU 的架构差异**

你可以研究：

- SIMD。

- 多线程。

- Cache。

- Tile-Based Rasterization。

- 内存带宽。

- 数据局部性。

这实际上已经涉及计算机体系结构和高性能计算。

4. **某些场景下软件渲染仍然有价值**

例如：

- 没有 GPU 的环境。

- GPU 功能不适用的特殊渲染需求。

- 离线渲染和软件模拟。

- 需要完全控制渲染过程的研究项目。

所以软光栅并不是已经被淘汰的技术。

## 建立一个正确的知识框架

## 计算机图形渲染

目标：将几何、材质、光照等信息转换成图像

**光栅化 Rasterization**

确定几何图元覆盖哪些屏幕采样位置

**软光栅**

Software

CPU 执行软件算法

自己实现覆盖判断、插值等

**硬光栅**

Hardware

GPU 硬件执行

专用硬件完成光栅化

再强调三个容易混淆的概念：

另外，光栅化不是唯一的渲染方法。例如 Ray Tracing（光线追踪）采用不同的几何可见性计算思路，也可以与光栅化结合使用。

## 在开始之前

在正式学习 TinyRenderer 之前，先想明白：

**假设屏幕上有一个三角形 ABC，它在三维空间中已经完成了投影，变成了二维屏幕上的三角形。**

现在有一个像素 P。我们需要解决：

1. 怎么判断 P 在不在三角形 ABC 内部？

2. 如果 P 在三角形内部，怎么知道它应该是什么颜色？

3. 如果 P 同时被两个三角形覆盖，应该显示哪个三角形？

这三个问题分别引出了：

- **重心坐标 / Edge Function**：判断覆盖关系。

- **插值 / Shader**：计算像素属性和颜色。

- **Z-Buffer**：解决前后遮挡关系。

这三就是进入软光栅世界最重要的入口。

## 代码

头文件`tgaimage.h`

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

这一章的主题是怎么把一条连续线段变成屏幕上的一串整数像素，Bresenham是这条探索路线的终点，而不是起点。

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

![image.png](/images/uploads/tinyrenderer-notes/img-03.webp)

```C++
#include "tgaimage.h"
#include <cmath>

constexpr TGAColor white   = {255, 255, 255, 255}; // attention, BGRA order
constexpr TGAColor green   = {  0, 255,   0, 255};
constexpr TGAColor red     = {  0,   0, 255, 255};
constexpr TGAColor blue    = {255, 128,  64, 255};
constexpr TGAColor yellow  = {  0, 200, 255, 255};

//函数
void line(int ax, int ay, int bx, int by, TGAImage &framebuffer, TGAColor color);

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
    line(cx, cy, ax, ay, framebuffer, yellow);//测试黄线
    line(ax, ay, cx, cy, framebuffer, red);

    framebuffer.set(ax, ay, white);
    framebuffer.set(bx, by, white);
    framebuffer.set(cx, cy, white);

    framebuffer.write_tga_file("framebuffer.tga");
    return 0;
}
```

### 第一次尝试

```C++
x(t) = aₓ + t·(bₓ - aₓ)
y(t) = aᵧ + t·(bᵧ - aᵧ)
```

这个公式本质上就是 “从 A 出发，朝 B 走 t 比例的位移” ，

![image.png](/images/uploads/tinyrenderer-notes/img-04.webp)

推导过程：

把"从 A 走到 B"写成向量运算

位移向量是 b - a。走其中 t 比例，就是 t·(b-a)。从 a 出发加上这段位移：`P(t) = a + t·(b - a)`

代码为：

```C++
void line(int ax, int ay, int bx, int by, TGAImage &framebuffer, TGAColor color) {
    for (float t=0.; t<1.; t+=.02) {
        int x = std::round( ax + (bx-ax)*t );
        int y = std::round( ay + (by-ay)*t );
        framebuffer.set(x, y, color);
    }
}
```

照搬参数方程：t 从 0 到 1，每次加 0.02，算出点后取整。

![image.png](/images/uploads/tinyrenderer-notes/img-05.webp)

两个问题：

1. **黄线从红线后面露出来**。黄 c→a 和红 a→c 是同一条线段、只是两端传入的顺序相反。但 t 的采样格子是固定的（0, .02, .04…），从 a 往 c 取和从 c 往 a 取，落到像素格上的四舍五入结果并不相同 → 两个方向画出的像素集合不一样。画线本应与方向无关。

2. **红线有缺口**。红线横跨 62-7=55 列，至少要有 55 个像素；但 t += .02 只有约 51 个采样点。采样点比像素列还少，必然漏格。

**根因**：采样步长按“t 的比例”固定死，不跟线段长短挂钩。短线浪费，长线不够。

### 第二次尝试

注意我们定义$x$为 的$t$函数，但也可以反过来，定义$t(x) = \frac{x - a_x}{b_x - a_x}$，然后 $y(t)$像之前一样计算。这样我就可以在 `x` 上做循环而不是 `t`，这样样本数量就会根据片段长度有所调整。

小心整数除法，比如 `（x-ax）/（bx-ax），` 可能是 bug 的来源。

```Python
void line(int ax, int ay, int bx, int by, TGAImage &framebuffer, TGAColor color) {

    for (int x=ax; x<=bx; x++) {
        float t = (x-ax) / static_cast<float>(bx-ax);

       int y = std::round( ay + (by-ay)*t );
        framebuffer.set(x, y, color);
    }
}
```

思路变了：**不再循环 t，而是循环 x**。每个整数列 x 一定画一个像素，t 由 x 反算出来：t(x) = (x-ax)/(bx-ax)。这样采样数自动等于线段横向长度。

- **static_cast\<float\> 不能省**：两边都是 int 的话 (x-ax)/(bx-ax) 是整数除法，余数会被截掉，t 就永远是 0 或 1。

- **红线缺口没了**：55 列每列都采一个点，斜率 \< 1，y 每列最多走一格。

但这一版又显出两个问题：

1. 绿线消失了。绿线调用是 line(c, b)，ax=cx=62, bx=12。for (int x=62; x\<=12; x++) 一次都不执行。循环默认了“终点在右边”。

2. 蓝线还是一段一段的。蓝线 a→b 是 dx=5, dy=34，x 只从 7 到 12 只有 6 列，y 要在 34 行里变化——每列必须一次跳好几行，中间全空着。按 x 循环只适合“横向更长”的线。

将除法映射到浮点数。这是最终的图片：

![image.png](/images/uploads/tinyrenderer-notes/img-06.webp)

**另外有个逻辑问题，**

循环是 `for (int x=ax; x<=bx; x++)`。当 `ax > bx` 时，循环一次都不会执行，所以 `line(cx, cy, bx, by, ...)` 和 `line(cx, cy, ax, ay, ...)` 什么也画不出来。线比较陡的时候（比如 a→b 这条线），点也会断开。这正好是 我们接下来要处理的问题：起点在右边时交换两个端点，线很陡时交换 x 和 y。

```C++
void line(int ax, int ay, int bx, int by, TGAImage &framebuffer, TGAColor color) {
    if (ax>bx) { // make it left−to−right
        std::swap(ax, bx);
        std::swap(ay, by);
    }
    for (int x=ax; x<=bx; x++) {
        float t = (x-ax) / static_cast<float>(bx-ax);
        int y = std::round( ay + (by-ay)*t );
        framebuffer.set(x, y, color);
    }
}
```

把端点互换，让分段从左到右。因此，绿色线条再次出现。注意黄线不可见：此时黄线和红线的呼叫完全相同，因此红线完全覆盖了黄色线。

![image.png](/images/uploads/tinyrenderer-notes/img-07.webp)

但是陡的蓝线仍然有洞。交换只能修方向，修不了“竖着比横着长”。

### 第三次尝试

给陡线做转置：

```C++
void line(int ax, int ay, int bx, int by, TGAImage &framebuffer, TGAColor color) {
    bool steep = std::abs(ax-bx) < std::abs(ay-by);
    if (steep) {  // 陡线：把图转置
        std::swap(ax, ay);
        std::swap(bx, by);
    }
    if (ax>bx) { // 保证从左到右
        std::swap(ax, bx);
        std::swap(ay, by);
    }
    for (int x=ax; x<=bx; x++) {
        float t = (x-ax) / static_cast<float>(bx-ax);
        int y = std::round( ay + (by-ay)*t );
        if (steep) // 写回时转置回来
            framebuffer.set(y, x, color);
        else
            framebuffer.set(x, y, color);
    }
}
```

- steep = \|Δx\| \< \|Δy\|：线更竖直时，把每个点的 x、y 对调。结构上相当于先把整张图转置，陡线就变缓线了。

- 转置后照常按 x 循环；蓝线 (7,3)→(12,37) 变成 (3,7)→(37,12)，x 有 35 列可循环，y 变化很小的步长，洞就没了。

- 写像素时 set(y, x) 再转置回来，落回原图位置。

![image.png](/images/uploads/tinyrenderer-notes/img-08.webp)

### 第四次尝试

不改结果，只改速度，而且是在第三版已经正确的代码上优化：

- Round 1：把 round(ay + (by-ay)*t) 换成增量 float y += (by-ay)/(bx-ax)，省掉每列一次除法+round。

- Round 2：y 改回 int，引入 float error：每列 error += \|dy\|/dx，error \> 0.5 就 y += ±1; error -= 1。

- Round 3：把 error 放大成整数 ierror，去掉浮点：

## 三角形光栅化

## 重心坐标

## 隐藏面消除

## 最朴素的相机处理

## 更好的相机

## 着色

## 更多数据！

## 切线空间

## 阴影映射

## 环境光遮蔽

## 附赠：卡通着色

## 后记
