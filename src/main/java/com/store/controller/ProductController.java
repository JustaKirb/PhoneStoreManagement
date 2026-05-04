package com.store.controller;

import com.store.dto.ResponseDTO;
import com.store.model.Product;
import com.store.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    private ProductRepository productRepository;

    @GetMapping
    public ResponseDTO<List<Product>> getAllProducts() {
        return ResponseDTO.success("Success", productRepository.findAll());
    }

    @PostMapping
    public ResponseDTO<?> addProduct(
            @RequestParam("name") String name,
            @RequestParam("brand") String brand,
            @RequestParam("price") double price,
            @RequestParam("stockQuantity") int stockQuantity,
            @RequestParam(value = "file", required = false) MultipartFile file // Chỗ này để nhận file ảnh
    ) {
        try {
            Product p = new Product();
            p.setName(name);
            p.setBrand(brand);
            p.setPrice(price);
            p.setStockQuantity(stockQuantity);

            // Logic lưu ảnh thẳng vào thư mục static/images của bạn
            if (file != null && !file.isEmpty()) {
                String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
                Path uploadPath = Paths.get("src/main/resources/static/images/");
                
                if (!Files.exists(uploadPath)) {
                    Files.createDirectories(uploadPath);
                }
                
                Path filePath = uploadPath.resolve(fileName);
                Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

                // Lưu đường dẫn vào CSDL
                p.setImageUrl("/images/" + fileName);
            }

            productRepository.save(p);
            return ResponseDTO.success("Product added successfully", p);
        } catch (Exception e) {
            return ResponseDTO.error("Error saving product: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseDTO<?> updateProduct(
            @PathVariable int id,
            @RequestParam("name") String name,
            @RequestParam("brand") String brand,
            @RequestParam("price") double price,
            @RequestParam("stockQuantity") int stockQuantity,
            @RequestParam(value = "file", required = false) MultipartFile file // Nhận ảnh mới (nếu có)
    ) {
        try {
            Optional<Product> opt = productRepository.findById(id);
            if (!opt.isPresent()) {
                return ResponseDTO.error("Product not found");
            }
            Product p = opt.get();

            // 2. Cập nhật các thông tin chữ
            p.setName(name);
            p.setBrand(brand);
            p.setPrice(price);
            p.setStockQuantity(stockQuantity);

            if (file != null && !file.isEmpty()) {
                String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
                Path uploadPath = Paths.get("src/main/resources/static/images/");
                
                if (!Files.exists(uploadPath)) {
                    Files.createDirectories(uploadPath);
                }
                
                Path filePath = uploadPath.resolve(fileName);
                Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

                p.setImageUrl("/images/" + fileName);
            }

            productRepository.save(p);
            return ResponseDTO.success("Product updated successfully", p);
        } catch (Exception e) {
            return ResponseDTO.error("Error updating product: " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseDTO<?> deleteProduct(@PathVariable int id) {
        productRepository.deleteById(id);
        return ResponseDTO.success("Product deleted", null);
    }
}
