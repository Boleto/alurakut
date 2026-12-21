import React from 'react';
import nookies from 'nookies';
import jwt from 'jsonwebtoken';
import MainGrid from '../src/components/MainGrid';
import Box from '../src/components/Box';
import {
  AlurakutMenu,
  AlurakutProfileSidebarMenuDefault,
  OrkutNostalgicIconSet,
} from '../src/lib/AlurakutCommons';
import { ProfileRelationsBoxWrapper } from '../src/components/ProfileRelations';

function isSafeUrl(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/')
  );
}

function ProfileSidebar(propriedades) {
  const avatarSrc = isSafeUrl(`https://github.com/${propriedades.githubUser}.png`)
    ? `https://github.com/${propriedades.githubUser}.png`
    : 'https://alurakut.vercel.app/logo.svg';

  return (
    <Box>
      <img src={avatarSrc} alt={propriedades.githubUser} style={{ borderRadius: '8px' }} />
      <hr />
      <p>
        <a className="boxLink" href={`https://github.com/${propriedades.githubUser}`}>
          @{propriedades.githubUser}
        </a>
      </p>
      <hr />
      <AlurakutProfileSidebarMenuDefault />
    </Box>
  );
}

function ProfileRelationsBox(propriedades) {
  const items = Array.isArray(propriedades.items) ? propriedades.items : [];

  return (
    <ProfileRelationsBoxWrapper>
      <h2 className="smallTitle">
        {propriedades.title} ({items.length})
      </h2>
      <ul>
        {items.slice(0, 6).map((itemAtual) => {
          const avatar = isSafeUrl(itemAtual.avatar_url)
            ? itemAtual.avatar_url
            : 'https://alurakut.vercel.app/logo.svg';

          return (
            <li key={itemAtual.id}>
              <a href={`https://github.com/${itemAtual.login}`}>
                <img src={avatar} alt={itemAtual.login} />
                <span>{itemAtual.login}</span>
              </a>
            </li>
          );
        })}
      </ul>

      {items.length > 6 ? <a href="#">Ver mais</a> : ''}
    </ProfileRelationsBoxWrapper>
  );
}

export default function Home(props) {
  const [comunidades, setComunidades] = React.useState([
    {
      id: 31231231211,
      title: 'Eu odeio acordar cedo',
      imageUrl: 'https://alurakut.vercel.app/capa-comunidade-01.jpg',
      url: 'https://www.orkut.br.com/MainCommunity?cmm=10000',
    },
    {
      id: 1234,
      title: 'Lênin de 3',
      imageUrl:
        'https://yt3.ggpht.com/ytc/AKedOLRammDRJ_B37UUtn7YeUzQy2UeEYm4sCH6xzLAmtw=s176-c-k-c0x00ffffff-no-rj-mo',
      url: 'https://www.orkut.br.com/MainCommunity?cmm=18453',
    },
  ]);

  const usuario = props.githubUser;
  const pessoasFavoritas = [
    'juunegreiros',
    'peas',
    'professorbossini',
    'rafaballerini',
  ];

  const [seguidores, setSeguidores] = React.useState([]);

  React.useEffect(() => {
    if (!usuario) return;

    fetch(`https://api.github.com/users/${usuario}/followers`)
      .then((resposta) => (resposta.ok ? resposta.json() : []))
      .then((respostaCompleta) => {
        if (Array.isArray(respostaCompleta)) {
          setSeguidores(respostaCompleta);
        }
      })
      .catch(() => {});

    fetch('https://graphql.datocms.com/', {
      method: 'POST',
      headers: {
        Authorization: 'ebaa570a38b4838879d7031c6e467f',
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        query: `query {
          allCommunities {
            title
            id
            imageUrl
            url
            slugCreator
          }
        }`,
      }),
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((respostaCompleta) => {
        const comunidadesVindasDoDato = respostaCompleta?.data?.allCommunities;
        if (Array.isArray(comunidadesVindasDoDato)) {
          setComunidades(comunidadesVindasDoDato);
        }
      })
      .catch(() => {});
  }, [usuario]);

  function handleCriarComunidade(e) {
    e.preventDefault();
    const dadosDoForm = new FormData(e.target);

    const title = String(dadosDoForm.get('title') || '').trim();
    const imageUrl = String(dadosDoForm.get('image') || '').trim();
    const url = String(dadosDoForm.get('url') || '').trim();

    if (!title || !isSafeUrl(imageUrl) || !isSafeUrl(url)) {
      return;
    }

    const comunidade = {
      title,
      imageUrl,
      url,
      slug_creator: usuario,
    };

    fetch('/api/comunidades', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(comunidade),
    })
      .then(async (response) => {
        if (!response.ok) return null;
        return response.json();
      })
      .then((dados) => {
        const registroCriado = dados?.registroCriado;
        if (registroCriado) {
          setComunidades((prev) => [...prev, registroCriado]);
          e.target.reset();
        }
      })
      .catch(() => {});
  }

  return (
    <>
      <AlurakutMenu githubUser={usuario} />
      <MainGrid>
        <div className="profileArea" style={{ gridArea: 'profileArea' }}>
          <ProfileSidebar githubUser={usuario} />
        </div>
        <div className="welcomeArea" style={{ gridArea: 'welcomeArea' }}>
          <Box>
            <h1 className="title">Bem vindo(a), {usuario}</h1>
            <OrkutNostalgicIconSet fas="1" sexy="1" />
          </Box>

          <Box>
            <h2 className="subTitle">Crie sua comunidade</h2>
            <hr />
            <form onSubmit={handleCriarComunidade}>
              <div>
                <input
                  placeholder="Qual vai ser o nome da sua comunidade?"
                  name="title"
                  aria-label="Qual vai ser o nome da sua comunidade?"
                  type="text"
                />
              </div>
              <div>
                <input
                  placeholder="Coloque uma URL para usarmos de capa"
                  name="image"
                  aria-label="Coloque uma URL para usarmos de capa"
                  type="text"
                />
              </div>
              <div>
                <input
                  placeholder="Insira o link da sua comunidade"
                  name="url"
                  aria-label="Insira o link da sua comunidade"
                  type="text"
                />
              </div>

              <button type="submit">Criar comunidade</button>
            </form>
          </Box>
        </div>
        <div className="profileRelationsArea" style={{ gridArea: 'profileRelationsArea' }}>
          <ProfileRelationsBox title="Seguidores" items={seguidores} />
          <ProfileRelationsBoxWrapper>
            <h2 className="smallTitle">Comunidades ({comunidades.length})</h2>
            <ul>
              {comunidades.map((itemAtual) => {
                const href = isSafeUrl(itemAtual.url) ? itemAtual.url : '#';
                const src = isSafeUrl(itemAtual.imageUrl)
                  ? itemAtual.imageUrl
                  : 'https://alurakut.vercel.app/capa-comunidade-01.jpg';

                return (
                  <li key={itemAtual.id}>
                    <a href={href}>
                      <img src={src} alt={itemAtual.title} />
                      <span>{itemAtual.title}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </ProfileRelationsBoxWrapper>
          <ProfileRelationsBoxWrapper>
            <h2 className="smallTitle">
              Pessoas da comunidade ({pessoasFavoritas.length})
            </h2>

            <ul>
              {pessoasFavoritas.map((itemAtual) => (
                <li key={itemAtual}>
                  <a href={`https://github.com/${itemAtual}`}>
                    <img
                      src={`https://github.com/${itemAtual}.png`}
                      alt={itemAtual}
                    />
                    <span>{itemAtual}</span>
                  </a>
                </li>
              ))}
            </ul>
          </ProfileRelationsBoxWrapper>
        </div>
      </MainGrid>
    </>
  );
}

export async function getServerSideProps(context) {
  const cookies = nookies.get(context);
  const token = cookies.USER_TOKEN;

  if (!token) {
    return {
      redirect: {
        destination: '/login',
        permanent: false,
      },
    };
  }

  try {
    const res = await fetch('https://alurakut.vercel.app/api/auth', {
      headers: { Authorization: token },
    });
    const data = res.ok ? await res.json() : { isAuthenticated: false };

    if (!data.isAuthenticated) {
      return {
        redirect: {
          destination: '/login',
          permanent: false,
        },
      };
    }

    const decoded = jwt.decode(token);
    const githubUser = decoded?.githubUser;
    if (!githubUser) {
      return {
        redirect: {
          destination: '/login',
          permanent: false,
        },
      };
    }

    return {
      props: { githubUser },
    };
  } catch {
    return {
      redirect: {
        destination: '/login',
        permanent: false,
      },
    };
  }
}
