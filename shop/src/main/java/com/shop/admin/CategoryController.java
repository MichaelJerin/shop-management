package com.shop.admin;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin/categories")
public class CategoryController {
    record CategoryRequest(@NotNull TxnType type, @NotBlank @Size(max = 50) String name) {}

    private final CategoryRepository categories;
    private final TxnRepository txns;

    CategoryController(CategoryRepository categories, TxnRepository txns) {
        this.categories = categories;
        this.txns = txns;
    }

    @GetMapping
    List<Category> list() {
        return categories.findAllByOrderByTypeAscNameAsc();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Category add(@Valid @RequestBody CategoryRequest req) {
        String name = clean(req.name());
        if (categories.findByTypeAndNameIgnoreCase(req.type(), name).isPresent()) throw duplicate();
        return categories.save(new Category(req.type(), name));
    }

    @PutMapping("/{id}")
    Category rename(@PathVariable Long id, @Valid @RequestBody CategoryRequest req) {
        Category category = find(id);
        String name = clean(req.name());
        categories.findByTypeAndNameIgnoreCase(category.getType(), name)
            .filter(other -> !other.getId().equals(id))
            .ifPresent(other -> { throw duplicate(); });
        category.rename(name);
        return categories.save(category);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable Long id) {
        if (txns.existsByCategoryId(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Category is in use");
        }
        categories.delete(find(id));
    }

    private Category find(Long id) {
        return categories.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private static String clean(String name) {
        return name.strip().replaceAll("\\s+", " ");
    }

    private static ResponseStatusException duplicate() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "Category already exists");
    }
}
