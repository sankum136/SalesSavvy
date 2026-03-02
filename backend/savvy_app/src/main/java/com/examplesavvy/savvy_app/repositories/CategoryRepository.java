package com.examplesavvy.savvy_app.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.examplesavvy.savvy_app.entities.Category;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
}
