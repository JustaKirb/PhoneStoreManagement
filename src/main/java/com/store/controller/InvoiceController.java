package com.store.controller;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.store.dto.CartItemDTO;
import com.store.dto.CheckoutRequestDTO;
import com.store.dto.InvoiceDetailResponseDTO;
import com.store.dto.ResponseDTO;
import com.store.model.Invoice;
import com.store.model.InvoiceDetail;
import com.store.model.Product;
import com.store.repository.InvoiceDetailRepository;
import com.store.repository.InvoiceRepository;
import com.store.repository.ProductRepository;

@RestController
@RequestMapping("/api/invoices")
public class InvoiceController {

    @Autowired
    private InvoiceRepository invoiceRepository;

    @Autowired
    private InvoiceDetailRepository invoiceDetailRepository;

    @Autowired
    private ProductRepository productRepository;

    @GetMapping
    public ResponseDTO<List<Invoice>> getAllInvoices() {
        return ResponseDTO.success("Success", invoiceRepository.findAll());
    }
    @GetMapping("/user/{userId}")
    public ResponseDTO<List<Invoice>> getUserInvoices(@PathVariable int userId) {
        return ResponseDTO.success("Success", invoiceRepository.findByUserId(userId));
    }
    @GetMapping("/{id}/details")
    public ResponseDTO<List<InvoiceDetailResponseDTO>> getInvoiceDetails(@PathVariable int id) {
        List<InvoiceDetail> details = invoiceDetailRepository.findByInvoiceId(id);
        List<InvoiceDetailResponseDTO> resultList = new ArrayList<>();
        for(InvoiceDetail d : details){
            InvoiceDetailResponseDTO dto = new InvoiceDetailResponseDTO();
            dto.setProductId(d.getProductId());
            dto.setQuantity(d.getQuantity());
            dto.setUnitPrice(d.getUnitPrice());
            
            String name="Unknown Product";
            Optional<Product> productOpt = productRepository.findById(d.getProductId());

            if(productOpt.isPresent()){
               name = productOpt.get().getName(); 
            }
            dto.setProductName(name);
            resultList.add(dto);
        }

        return ResponseDTO.success("Success", resultList);
    }

    @PostMapping("/checkout")
    @Transactional
    public ResponseDTO<?> checkout(@RequestBody CheckoutRequestDTO request) {
        // Create Invoice
        Invoice invoice = new Invoice();
        invoice.setUserId(request.getUserId());
        invoice.setTotalPrice(request.getTotalPrice());
        invoice.setCheckedOut(false); // Admin needs to approve
        invoice = invoiceRepository.save(invoice);

        // Save Invoice Details and Deduct Stock
        for (CartItemDTO item : request.getItems()) {
            InvoiceDetail detail = new InvoiceDetail();
            detail.setInvoiceId(invoice.getId());
            detail.setProductId(item.getProductId());
            detail.setQuantity(item.getQuantity());
            detail.setUnitPrice(item.getUnitPrice());
            invoiceDetailRepository.save(detail);

            // Deduct stock
            Optional<Product> prodOpt = productRepository.findById(item.getProductId());
            if (prodOpt.isPresent()) {
                Product p = prodOpt.get();
                if (p.getStockQuantity() < item.getQuantity()) {
                    throw new RuntimeException("Not enough stock for product " + p.getName());
                }
                p.setStockQuantity(p.getStockQuantity() - item.getQuantity());
                productRepository.save(p);
            }
        }
        return ResponseDTO.success("Order Placed Successfully. Waiting for Admin Approval.", invoice);
    }
    @GetMapping("/{id}/productName")
    public String getProductName(@PathVariable int id) {
        List<InvoiceDetail> details = invoiceDetailRepository.findByInvoiceId(id);
        if (details.isEmpty()) return "Unknown Product";
        int productId = details.get(0).getProductId();
        Optional<Product> prodOpt = productRepository.findById(productId);
        return prodOpt.map(Product::getName).orElse("Unknown Product");
    }

    @PutMapping("/{id}/approve")
    public ResponseDTO<Invoice> approveInvoice(@PathVariable int id) {
        Optional<Invoice> opt = invoiceRepository.findById(id);
        if(opt.isPresent()) {
            Invoice inv = opt.get();
            inv.setCheckedOut(true);
            invoiceRepository.save(inv);
            return ResponseDTO.success("Invoice Approved", inv);
        }
        return ResponseDTO.error("Invoice not found");
    }

    @DeleteMapping("/{id}/decline")
    @Transactional
    public ResponseDTO<?> declineInvoice(@PathVariable int id){
        Optional<Invoice> optInvoice = invoiceRepository.findById(id);
        if (!optInvoice.isPresent()) {
            return ResponseDTO.error("Invoice not found");
        }
        Invoice invoice=optInvoice.get();
        List<InvoiceDetail> details = invoiceDetailRepository.findByInvoiceId(id);
        for(InvoiceDetail detail : details){
            Optional<Product> optProduct = productRepository.findById(detail.getProductId());
            if(optProduct.isPresent()){
                Product product= optProduct.get();
                product.setStockQuantity(product.getStockQuantity() + detail.getQuantity());
                productRepository.save(product);
            }
        }
        invoiceDetailRepository.deleteAll(details);
        invoiceRepository.delete(invoice);
        return ResponseDTO.success("Invoice declined and stock restored successfully", null);
    }
}
