package com.biernatmdev.greencharge.repositories;

import com.biernatmdev.greencharge.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {

}
