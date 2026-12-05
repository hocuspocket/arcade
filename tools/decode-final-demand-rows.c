/* Host reference for the fighter row format: byte, six-bit and local-palette
   RLE with reconstructed lighting, and references to earlier inline rows.
   Input: TKR1, u16 frame count, u16 width/height pairs, u32 byte count, stream.
   Output: each decoded indexed frame, including rim tags and transparency.
   All header integers are little-endian. No firmware API is changed. */
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int number(unsigned count, uint32_t *value)
{
    *value = 0;
    for (unsigned i = 0; i < count; i++) {
        int c = getchar();
        if (c == EOF) return 0;
        *value |= (uint32_t)c << (i * 8);
    }
    return 1;
}

static int frame(const uint8_t *data, size_t length, size_t *cursor,
                 unsigned w, unsigned h, uint8_t *out)
{
    memset(out, 0, w * h);
    for (unsigned y = 0; y < h; y++) {
        size_t start = *cursor;
        if (*cursor >= length) return 0;
        unsigned mode = data[(*cursor)++];
        if (!mode) continue;
        if ((mode != 1 && mode != 2 && mode != 3 && mode != 4) || *cursor >= length) return 0;
        unsigned x = data[(*cursor)++];
        size_t q = *cursor, limit = length;
        unsigned kind = mode;
        if (mode == 2) {
            if (*cursor + 3 > length) return 0;
            q = data[*cursor] | ((uint32_t)data[*cursor + 1] << 8) | ((uint32_t)data[*cursor + 2] << 16);
            *cursor += 3;
            if (q < 2 || q >= start || (data[q - 2] != 1 && data[q - 2] != 3 && data[q - 2] != 4)) return 0;
            kind = data[q - 2]; limit = start;
        }
        uint8_t colours[32] = {0};
        unsigned colour_count = 0, width = 6;
        if (kind == 4) {
            if (q >= limit) return 0;
            colour_count = data[q++];
            if (!colour_count || colour_count > 31 || q + colour_count > limit) return 0;
            for (unsigned i = 1; i <= colour_count; i++) {
                unsigned colour = data[q++];
                if (!colour || colour > 63) return 0;
                for (unsigned j = 1; j < i; j++) if (colours[j] == colour) return 0;
                colours[i] = colour;
            }
            width = 1;
            while ((1u << width) <= colour_count) width++;
        }
        for (;;) {
            if (q + 2 > limit) return 0;
            unsigned skip = data[q++], count = data[q++];
            if (!count) { if (skip) return 0; break; }
            x += skip;
            unsigned count_bytes = kind >= 3 ? (count * width + 7) >> 3 : count;
            if (x + count > w || q + count_bytes > limit) return 0;
            if (kind >= 3) {
                uint32_t word = 0;
                unsigned bits = 0;
                for (unsigned k = 0; k < count; k++) {
                    if (bits < width) { word |= (uint32_t)data[q++] << bits; bits += 8; }
                    unsigned value = word & ((1u << width) - 1);
                    word >>= width; bits -= width;
                    if (kind == 4 && value > colour_count) return 0;
                    out[y * w + x + k] = kind == 4 ? colours[value] : value;
                }
                if (word) return 0;
            } else {
                memcpy(out + y * w + x, data + q, count);
                q += count;
            }
            x += count;
        }
        if (kind >= 3) {
            uint8_t *row = out + y * w;
            for (unsigned i = 0; i < w; i++) {
                if (row[i] <= 1) continue;
                if (!i || row[i - 1] <= 1) row[i] |= 64;
                else if (i + 1 == w || row[i + 1] <= 1) row[i] |= 128;
            }
            for (unsigned i = 0; i < w; i++) {
                if (row[i] <= 1 || (row[i] >> 6)) continue;
                if ((i && (row[i - 1] >> 6) == 1) || (i + 1 < w && (row[i + 1] >> 6) == 2)) row[i] |= 192;
            }
        }
        if (mode != 2) *cursor = q;
    }
    return 1;
}

int main(void)
{
    uint8_t magic[4];
    uint32_t n, length, sizes[512];
    if (fread(magic, 1, 4, stdin) != 4 || memcmp(magic, "TKR1", 4) ||
        !number(2, &n) || n < 1 || n > 256) return 1;
    for (unsigned i = 0; i < n * 2; i++)
        if (!number(2, &sizes[i]) || sizes[i] < 1 || sizes[i] > 255) return 1;
    if (!number(4, &length) || length > 0xffffff) return 1;
    uint8_t *data = malloc(length ? length : 1), out[255 * 255];
    if (!data) return 2;
    if (fread(data, 1, length, stdin) != length || getchar() != EOF) { free(data); return 1; }
    size_t cursor = 0;
    for (unsigned i = 0; i < n; i++) {
        if (!frame(data, length, &cursor, sizes[i * 2], sizes[i * 2 + 1], out)) { free(data); return 3; }
        if (fwrite(out, 1, sizes[i * 2] * sizes[i * 2 + 1], stdout) != sizes[i * 2] * sizes[i * 2 + 1]) { free(data); return 4; }
    }
    free(data);
    return cursor != length ? 3 : (ferror(stdout) ? 4 : 0);
}
