package com.mgt;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;

import org.junit.jupiter.api.Test;

import com.google.zxing.qrcode.QRCodeWriter;

class QrDependencyTest {
    @Test
    void zxingQrWriterIsAvailableOnClasspath() {
        assertDoesNotThrow(QRCodeWriter::new);
    }
}
