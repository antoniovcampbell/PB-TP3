package com.pbtp1.avaliacoes.client;

import com.pbtp1.shared.dto.ProdutoDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.GetMapping;


@FeignClient(name = "catalogo-service", url = "${catalogo.service.url:http://localhost:8080}")
public interface ProdutoClient {

    @GetMapping("/produtos/{id}")
    ProdutoDTO buscarProduto(@PathVariable("id") Long id);
}