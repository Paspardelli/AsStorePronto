-- ===========================================
-- MIGRAÇÃO: Gerenciar Admin Único - AsStore
-- Execute este script no Supabase SQL Editor
-- ===========================================

-- 1. Funçao para garantir apenas 1 admin
CREATE OR REPLACE FUNCTION ensure_single_admin()
RETURNS TABLE (status TEXT, admin_email TEXT, admin_created_at TIMESTAMP) AS $$
DECLARE
  admin_count INT;
  oldest_admin_id UUID;
BEGIN
  -- Contar quantos admins existem
  SELECT COUNT(*) INTO admin_count FROM user_profiles WHERE role = 'admin';
  
  IF admin_count = 0 THEN
    RAISE WARNING 'Nenhum admin encontrado. Execute o script abaixo para definir um admin:';
    RAISE WARNING 'UPDATE user_profiles SET role = ''admin'' WHERE email = ''seu-email@aqui.com'' LIMIT 1;';
    RETURN QUERY SELECT 'ERROR: Nenhum admin encontrado'::TEXT, NULL::TEXT, NULL::TIMESTAMP;
    RETURN;
  END IF;
  
  IF admin_count > 1 THEN
    -- Encontrar o admin mais antigo
    SELECT id INTO oldest_admin_id 
    FROM user_profiles 
    WHERE role = 'admin' 
    ORDER BY created_at ASC LIMIT 1;
    
    -- Remover role de admin de todos os outros
    UPDATE user_profiles 
    SET role = 'user' 
    WHERE role = 'admin' AND id != oldest_admin_id;
    
    RETURN QUERY 
    SELECT 
      'OK: Múltiplos admins encontrados. Mantendo apenas o mais antigo.'::TEXT,
      email,
      created_at
    FROM user_profiles 
    WHERE id = oldest_admin_id;
    RETURN;
  END IF;
  
  -- Se apenas 1 admin
  RETURN QUERY 
  SELECT 
    'OK: Apenas 1 admin encontrado.'::TEXT,
    email,
    created_at
  FROM user_profiles 
  WHERE role = 'admin';
END;
$$ LANGUAGE plpgsql;

-- 2. Trigger para prevenir múltiplos admins
CREATE OR REPLACE FUNCTION prevent_multiple_admins()
RETURNS TRIGGER AS $$
DECLARE
  admin_count INT;
BEGIN
  -- Se tentando atualizar para admin
  IF NEW.role = 'admin' THEN
    -- Contar admins atuais (excluindo este registro)
    SELECT COUNT(*) INTO admin_count 
    FROM user_profiles 
    WHERE role = 'admin' AND id != NEW.id;
    
    IF admin_count > 0 THEN
      RAISE EXCEPTION 'Já existe um admin no sistema. Máximo 1 admin permitido.';
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. Criar trigger
DROP TRIGGER IF EXISTS prevent_multiple_admins_trigger ON user_profiles;
CREATE TRIGGER prevent_multiple_admins_trigger
  BEFORE INSERT OR UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION prevent_multiple_admins();

-- 4. INSTRUÇÕES PARA DEFINIR UM ADMIN:
-- =====================================
-- Escolha um email que você controla e execute:
-- 
-- UPDATE user_profiles 
-- SET role = 'admin'
-- WHERE email = 'seu-email@aqui.com'
-- LIMIT 1;
--
-- Depois execute a função para validar:
-- SELECT * FROM ensure_single_admin();

-- 5. Para verificar quem é o admin atualmente:
-- SELECT id, email, role, created_at FROM user_profiles WHERE role = 'admin';

-- 6. Para remover admins de um usuário (torná-lo user):
-- UPDATE user_profiles SET role = 'user' WHERE email = 'email@aqui.com';
