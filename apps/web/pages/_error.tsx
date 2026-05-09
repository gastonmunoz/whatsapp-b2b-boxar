function Error({ statusCode }: { statusCode?: number }) {
  return (
    <div style={{ padding: 40, fontFamily: 'system-ui' }}>
      <h1>{statusCode ?? 'Error'}</h1>
      <p>Algo salio mal.</p>
    </div>
  );
}
Error.getInitialProps = ({ res, err }: any) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404;
  return { statusCode };
};
export default Error;
