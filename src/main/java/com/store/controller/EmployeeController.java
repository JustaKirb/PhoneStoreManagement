package com.store.controller;

import com.store.dto.ResponseDTO;
import com.store.model.Employee;
import com.store.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {
    
    @Autowired
    private EmployeeRepository employeeRepository;

    @GetMapping
    public ResponseDTO<List<Employee>> getAllEmployees() {
        return ResponseDTO.success("Success", employeeRepository.findAll());
    }

    @PostMapping
    public ResponseDTO<Employee> addEmployee(@RequestBody Employee employee) {
        return ResponseDTO.success("Employee added", employeeRepository.save(employee));
    }
    
    @PutMapping("/{id}")
    public ResponseDTO<Employee> updateEmployee(@PathVariable int id, @RequestBody Employee employee) {
        employee.setId(id);
        return ResponseDTO.success("Employee updated", employeeRepository.save(employee));
    }

    @DeleteMapping("/{id}")
    public ResponseDTO<?> deleteEmployee(@PathVariable int id) {
        employeeRepository.deleteById(id);
        return ResponseDTO.success("Employee deleted", null);
    }
}
