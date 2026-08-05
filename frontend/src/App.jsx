import { useCallback, useEffect, useState } from 'react'
import AvaliacoesPorProduto from './AvaliacoesPorProduto'
import './App.css'

const PRODUTOS_API = 'http://localhost:8080/produtos'

function App() {

  const [produtos, setProdutos] = useState([])

  const [nome, setNome] = useState('')
  const [descricao, setDescricao] = useState('')
  const [preco, setPreco] = useState('')

  const [editandoId, setEditandoId] = useState(null)

  const carregarProdutos = useCallback(async () => {
    const resposta = await fetch(PRODUTOS_API)
    const dados = await resposta.json()
    setProdutos(dados)
  }, [])

  useEffect(() => {
    let ativo = true

    fetch(PRODUTOS_API)
        .then(resposta => resposta.json())
        .then(dados => {
          if (ativo) setProdutos(dados)
        })

    return () => {
      ativo = false
    }
  }, [])

  async function salvarProduto(e) {

    e.preventDefault()

    const produto = {
      nome,
      descricao,
      preco
    }

    // EDITAR
    if (editandoId !== null) {

      await fetch(`http://localhost:8080/produtos/${editandoId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(produto)
      })

      setEditandoId(null)

    } else {

      // CADASTRAR
      await fetch('http://localhost:8080/produtos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(produto)
      })
    }

    limparFormulario()

    carregarProdutos()
  }

  function editarProduto(produto) {

    setNome(produto.nome)
    setDescricao(produto.descricao)
    setPreco(produto.preco)

    setEditandoId(produto.id)
  }

  async function deletarProduto(id) {

    await fetch(`http://localhost:8080/produtos/${id}`, {
      method: 'DELETE'
    })

    carregarProdutos()
  }

  function limparFormulario() {
    setNome('')
    setDescricao('')
    setPreco('')
  }

  function cancelarEdicao() {
    limparFormulario()
    setEditandoId(null)
  }

  function formatarPreco(valor) {
    return Number(valor).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    })
  }

  return (

      <div className="container">

        <header className="app-header">
          <h1>Catálogo de Produtos</h1>
          <p className="subtitulo">Gerencie seus produtos e veja as avaliações dos clientes</p>
        </header>

        <section className="form-card">
          <h2 className="form-titulo">
            {editandoId !== null ? `Editar produto #${editandoId}` : 'Novo produto'}
          </h2>

          <form className="form-grid" onSubmit={salvarProduto}>

            <div className="campo">
              <label htmlFor="nome">Nome</label>
              <input
                  id="nome"
                  type="text"
                  placeholder="Ex.: Smartphone"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  required
              />
            </div>

            <div className="campo">
              <label htmlFor="descricao">Descrição</label>
              <input
                  id="descricao"
                  type="text"
                  placeholder="Ex.: Smartphone Android 128GB"
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  required
              />
            </div>

            <div className="campo">
              <label htmlFor="preco">Preço</label>
              <input
                  id="preco"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0,00"
                  value={preco}
                  onChange={(e) => setPreco(e.target.value)}
                  required
              />
            </div>

            <div className="form-acoes">
              {editandoId !== null && (
                  <button type="button" className="btn btn-secundario" onClick={cancelarEdicao}>
                    Cancelar
                  </button>
              )}
              <button type="submit" className="btn btn-primario">
                {editandoId !== null ? 'Atualizar produto' : 'Cadastrar produto'}
              </button>
            </div>

          </form>
        </section>

        <section className="lista-produtos">

          {
            produtos.length === 0
                ? <p className="sem-produtos">Nenhum produto cadastrado ainda.</p>
                : produtos.map(produto => (

                    <div className="card" key={produto.id}>

                      <div className="card-corpo">
                        <h2 className="card-titulo">{produto.nome}</h2>
                        <p className="card-descricao">{produto.descricao}</p>
                        <span className="card-preco">{formatarPreco(produto.preco)}</span>
                      </div>

                      <div className="botoes">
                        <button className="btn btn-editar" onClick={() => editarProduto(produto)}>
                          Editar
                        </button>
                        <button className="btn btn-deletar-produto" onClick={() => deletarProduto(produto.id)}>
                          Excluir
                        </button>
                      </div>

                      <AvaliacoesPorProduto produtoId={produto.id} />

                    </div>
                ))
          }

        </section>

      </div>
  )
}

export default App